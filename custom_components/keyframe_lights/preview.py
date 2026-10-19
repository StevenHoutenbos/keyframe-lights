"""Preview on lights: show a Timeline (played at speed) or a Scene on a Light Group's
real lights from the panel's editor, instead of the Active Timeline.

One Preview per Light Group id (the group may be an unsaved draft). Starting a new
Preview for a group replaces the running one without restoring in between. While a
Preview runs, every saved group's controller that owns one of its lights is
suspended (no commands, no Manual Change detection) and recognises the Preview's
Contexts as its own. When the Preview ends, those controllers take control again
where the Timeline is driving (on, not paused, not on Manual Hold); every other
light is restored to the state captured when the Preview started. A Preview never
causes a Manual Hold and never changes the Dimmer Level.

Owned by KeyframeLightsRuntime (runtime.preview); the WebSocket commands in
websocket_api.py are its only callers. Contract: docs/plan.md.
"""

from __future__ import annotations

import asyncio
import logging
from collections.abc import Callable, Coroutine
from dataclasses import dataclass, field, replace
from datetime import date, datetime, time, timedelta
from typing import TYPE_CHECKING, Any
from zoneinfo import ZoneInfo

from homeassistant.components.light import (
    ATTR_BRIGHTNESS,
    ATTR_COLOR_MODE,
    ATTR_COLOR_TEMP_KELVIN,
    ATTR_RGB_COLOR,
    ATTR_TRANSITION,
    ATTR_XY_COLOR,
    ColorMode,
)
from homeassistant.const import ATTR_ENTITY_ID, STATE_OFF, STATE_ON
from homeassistant.core import CALLBACK_TYPE, Context, HomeAssistant, State, callback
from homeassistant.helpers.event import async_call_later, async_track_point_in_utc_time
from homeassistant.util import dt as dt_util

from .engine import evaluate, throttle, timeline
from .engine.model import LightGroup, LightSetting, Scene, Segment
from .engine.scene import resolve_light_setting

if TYPE_CHECKING:
    from .controller import GroupController
    from .runtime import KeyframeLightsRuntime

_LOGGER = logging.getLogger(__name__)

MINUTES_PER_DAY = 24 * 60
# Play: one frame per tick of real time, at least this long ...
PLAY_MIN_TICK_S = 0.5
# ... and this long per light, so a big group does not flood its network.
PLAY_TICK_PER_LIGHT_S = 0.15
SCENE_TRANSITION_S = 0.3
# A Scene Preview ends this long after the last update.
SCENE_IDLE_TIMEOUT_S = 120.0
RESTORE_TRANSITION_S = 1.0

PreviewEvent = dict[str, Any]
EventCallback = Callable[[PreviewEvent], None]


def play_tick_s(light_count: int) -> float:
    """Real-time length of one Play tick for a group of `light_count` lights."""
    return max(PLAY_MIN_TICK_S, PLAY_TICK_PER_LIGHT_S * light_count)


def single_timeline_group(group: LightGroup, timeline_id: str) -> LightGroup:
    """`group` with only `timeline_id`, assigned to every weekday: Play shows that
    Timeline on the start day and again on the next day (Solar Keyframes resolved
    for each actual date), so the wrap past midnight stays within it."""
    tl = group.timelines[timeline_id]
    return replace(group, timelines={timeline_id: replace(tl, weekdays=frozenset(range(7)))})


def local_moment(day: date, minute: float, tz: ZoneInfo) -> datetime:
    """Wall-clock `minute` (may exceed one day) after local midnight of `day`."""
    return datetime.combine(day, time(0), tzinfo=tz) + timedelta(minutes=minute)


def restore_call(state: State | None) -> tuple[str, dict[str, Any]] | None:
    """(service, data) that puts a light back into a captured state, or None when
    there is nothing to restore (unknown or unavailable when captured)."""
    if state is None or state.state not in (STATE_ON, STATE_OFF):
        return None
    if state.state == STATE_OFF:
        return "turn_off", {ATTR_TRANSITION: RESTORE_TRANSITION_S}
    attrs = state.attributes
    data: dict[str, Any] = {ATTR_TRANSITION: RESTORE_TRANSITION_S}
    if (brightness := attrs.get(ATTR_BRIGHTNESS)) is not None:
        data[ATTR_BRIGHTNESS] = brightness
    mode = attrs.get(ATTR_COLOR_MODE)
    if mode == ColorMode.COLOR_TEMP and attrs.get(ATTR_COLOR_TEMP_KELVIN) is not None:
        data[ATTR_COLOR_TEMP_KELVIN] = attrs[ATTR_COLOR_TEMP_KELVIN]
    elif mode in (ColorMode.HS, ColorMode.XY) and attrs.get(ATTR_XY_COLOR) is not None:
        data[ATTR_XY_COLOR] = list(attrs[ATTR_XY_COLOR])
    elif mode in (ColorMode.RGB, ColorMode.RGBW, ColorMode.RGBWW) and attrs.get(ATTR_RGB_COLOR) is not None:
        data[ATTR_RGB_COLOR] = list(attrs[ATTR_RGB_COLOR])
    return "turn_on", data


@dataclass
class _Play:
    """A running Play: `steps` ticks of `tick_s` real seconds after `started`."""

    group: LightGroup  # single_timeline_group
    day: date
    tz: ZoneInfo
    start_minute: float
    steps: int
    tick_s: float
    caps: dict[str, Any]
    started: datetime
    step: int = 0
    segment: Segment | None = None


@dataclass
class _Session:
    """The Preview of one Light Group id. Its activity (Play or Scene) can be replaced."""

    group: LightGroup
    captured: dict[str, State | None] = field(default_factory=dict)
    controllers: list[GroupController] = field(default_factory=list)
    last_sent: dict[str, LightSetting] = field(default_factory=dict)
    # Current activity
    token: object = field(default_factory=object)
    owner: object | None = None
    cancel_tick: Callable[[], None] | None = None  # the next Play tick
    on_event: EventCallback | None = None
    unsub_idle: CALLBACK_TYPE | None = None


class PreviewManager:
    """All running Previews. Created and owned by KeyframeLightsRuntime."""

    def __init__(self, hass: HomeAssistant, runtime: KeyframeLightsRuntime) -> None:
        self.hass = hass
        self._runtime = runtime
        self._sessions: dict[str, _Session] = {}
        self._ending: dict[str, _Session] = {}  # stopped, still handing the lights back
        self._tasks: set[asyncio.Task] = set()

    def is_previewing(self, group_id: str) -> bool:
        return group_id in self._sessions

    # --- starting ---------------------------------------------------------------

    @callback
    def async_play(
        self,
        group: LightGroup,
        timeline_id: str,
        day: date,
        start_minute: float,
        duration_s: float,
        on_event: EventCallback,
        owner: object | None = None,
    ) -> object:
        """Play `timeline_id` on the lights from `start_minute` of `day` through 24 h
        of wall-clock time, compressed into `duration_s`. `on_event` gets
        {minute, day_offset, done: False} every tick, then {done: True}; the Preview
        then ends. Raises (engine errors) before anything changes when the draft
        cannot be evaluated. Returns a token for async_stop."""
        played = single_timeline_group(group, timeline_id)
        tz = ZoneInfo(self._runtime.location.time_zone)
        caps = self._capabilities(group)
        # Evaluate the first moment now so a broken draft is an error, not a dead Preview.
        self._frame_lights(played, None, local_moment(day, start_minute, tz), caps)

        session = self._session_for(group, owner)
        session.on_event = on_event
        steps = max(1, int(duration_s // play_tick_s(len(group.lights))))
        play = _Play(
            group=played,
            day=day,
            tz=tz,
            start_minute=start_minute,
            steps=steps,
            tick_s=duration_s / steps,
            caps=caps,
            started=dt_util.utcnow(),
        )
        token = session.token
        # First tick on the next loop iteration: the caller sends its result first.
        handle = self.hass.loop.call_soon(self._async_play_tick, session, token, play)
        session.cancel_tick = handle.cancel
        return token

    @callback
    def async_show_scene(self, group: LightGroup, scene: Scene, owner: object | None = None) -> object:
        """Show `scene` on the group's lights now; ends SCENE_IDLE_TIMEOUT_S after the
        last call. Returns a token for async_stop."""
        caps = self._capabilities(group)
        targets = {eid: resolve_light_setting(scene, eid, caps[eid]) for eid in group.lights}
        session = self._session_for(group, owner)
        self._send(session, targets, caps, SCENE_TRANSITION_S)
        token = session.token

        @callback
        def _idle(_now: datetime) -> None:
            session.unsub_idle = None
            self._track(self.async_stop(group.id, token=token))

        session.unsub_idle = async_call_later(self.hass, SCENE_IDLE_TIMEOUT_S, _idle)
        return token

    @callback
    def async_controller_added(self, controller: GroupController) -> None:
        """A group was saved while a Preview covers its id or lights: suspend it too."""
        for session in self._sessions.values():
            self._suspend_overlapping(session, [controller])

    # --- ending -------------------------------------------------------------------

    async def async_stop(self, group_id: str, *, token: object = None, owner: object = None) -> None:
        """End the group's Preview (only if it is still `token`'s / `owner`'s activity)."""
        session = self._sessions.get(group_id)
        if session is None:
            return
        if (token is not None and session.token is not token) or (
            owner is not None and session.owner is not owner
        ):
            return
        # Everything up to the first await runs before the next WebSocket message is
        # handled, so a Preview started right after this stop is never cancelled by it.
        del self._sessions[group_id]
        self._end_activity(session)
        self._ending[group_id] = session
        try:
            await self._async_hand_back(session)
        finally:
            if self._ending.get(group_id) is session:
                del self._ending[group_id]

    async def async_stop_all(self) -> None:
        """Unload: end every Preview, then drop anything still running."""
        for group_id in list(self._sessions):
            await self.async_stop(group_id)
        for task in list(self._tasks):
            task.cancel()
        self._tasks.clear()

    # --- internals ------------------------------------------------------------------

    def _capabilities(self, group: LightGroup) -> dict[str, Any]:
        return {eid: self._runtime.capabilities(eid) for eid in group.lights}

    def _session_for(self, group: LightGroup, owner: object | None) -> _Session:
        """The group's session with a fresh activity; created (capturing the lights'
        states and suspending controllers) when no Preview was running."""
        session = self._sessions.get(group.id)
        if session is None:
            session = self._sessions[group.id] = _Session(group=group)
            if (ending := self._ending.get(group.id)) is not None:
                # Stopped a moment ago and not restored yet: the lights still show
                # that Preview, so keep the states it captured before it started.
                session.captured = dict(ending.captured)
        else:
            self._end_activity(session)
            session.group = group
            session.token = object()
        session.owner = owner
        for eid in group.lights:
            if eid not in session.captured:
                session.captured[eid] = self.hass.states.get(eid)
        self._suspend_overlapping(session, list(self._runtime.controllers.values()))
        return session

    @staticmethod
    def _suspend_overlapping(session: _Session, controllers: list[GroupController]) -> None:
        lights = set(session.group.lights)
        for controller in controllers:
            if controller in session.controllers:
                continue
            if controller.group.id == session.group.id or lights & set(controller.group.lights):
                controller.async_begin_preview()
                session.controllers.append(controller)

    def _end_activity(self, session: _Session) -> None:
        if session.cancel_tick is not None:
            session.cancel_tick()
            session.cancel_tick = None
        if session.on_event is not None:
            on_event, session.on_event = session.on_event, None
            on_event({"done": True})
        if session.unsub_idle is not None:
            session.unsub_idle()
            session.unsub_idle = None

    async def _async_hand_back(self, session: _Session) -> None:
        """Controllers take their lights back; every other light is restored."""
        driven: set[str] = set()
        for controller in session.controllers:
            try:
                driven |= await controller.async_end_preview()
            except Exception:
                _LOGGER.exception("Ending the Preview of %s failed", controller.group.id)
        context = self._context(session)

        async def _restore(eid: str, service: str, data: dict[str, Any]) -> None:
            if session.group.id in self._sessions:
                return  # a new Preview of this group has the lights (and the captured states)
            await self._async_call(eid, service, data, context)

        calls = []
        for eid, state in session.captured.items():
            if eid in driven or (call := restore_call(state)) is None:
                continue
            calls.append(_restore(eid, *call))
        await asyncio.gather(*calls)

    @callback
    def _async_play_tick(self, session: _Session, token: object, play: _Play) -> None:
        """One Play tick: send the frame, report it, schedule the next tick (on the
        wall clock, so ticks do not drift) or end the Preview after the last one."""
        session.cancel_tick = None
        if session.token is not token:
            return
        done = play.step >= play.steps
        try:
            minute = play.start_minute + MINUTES_PER_DAY * play.step / play.steps
            moment = local_moment(play.day, minute, play.tz)
            play.segment, lights = self._frame_lights(play.group, play.segment, moment, play.caps)
            self._send(session, lights, play.caps, play.tick_s)
            if session.on_event is not None:
                day_offset, wall_minute = divmod(minute, MINUTES_PER_DAY)
                session.on_event({"minute": wall_minute, "day_offset": int(day_offset), "done": False})
        except Exception:
            _LOGGER.exception("Preview of %s stopped", play.group.id)
            done = True
        if done:
            # Played through (or failed): report done and end the Preview.
            self._end_activity(session)
            self._track(self.async_stop(play.group.id, token=token))
            return
        play.step += 1

        @callback
        def _next(_now: datetime) -> None:
            self._async_play_tick(session, token, play)

        session.cancel_tick = async_track_point_in_utc_time(
            self.hass, _next, play.started + timedelta(seconds=play.step * play.tick_s)
        )

    def _frame_lights(
        self, played: LightGroup, segment: Segment | None, moment: datetime, caps: dict[str, Any]
    ) -> tuple[Segment | None, dict[str, LightSetting]]:
        """(segment, Timeline output per light) at `moment`; no dimmer is applied.
        Segments are contiguous, so a new one is only looked up when `moment` leaves
        the current one."""
        if segment is None or not (segment.previous.at <= moment < segment.next.at):
            segment = timeline.segment_at(played, moment, self._runtime.location)
        if segment is None:
            return None, {}
        return segment, evaluate.frame_for_segment(played, segment, moment, caps).lights

    def _send(
        self, session: _Session, targets: dict[str, LightSetting], caps: dict[str, Any], transition_s: float
    ) -> None:
        """Send visible changes (vs what this Preview sent last) to available lights."""
        context: Context | None = None
        for eid, target in targets.items():
            state = self.hass.states.get(eid)
            if state is None or state.state not in (STATE_ON, STATE_OFF):
                continue
            if not throttle.is_visible_change(session.last_sent.get(eid), target):
                continue
            session.last_sent[eid] = target
            service, data = throttle.service_call(target, caps[eid], transition_s)
            context = context or self._context(session)
            self._track(self._async_call(eid, service, data, context))

    def _context(self, session: _Session) -> Context:
        context = Context()
        for controller in session.controllers:
            controller.async_claim_context(context)
        return context

    async def _async_call(self, eid: str, service: str, data: dict[str, Any], context: Context) -> None:
        try:
            await self.hass.services.async_call(
                "light", service, {**data, ATTR_ENTITY_ID: eid}, blocking=True, context=context
            )
        except Exception as err:  # noqa: BLE001 - one bad light must not stop the Preview
            _LOGGER.warning("Keyframe Lights Preview could not send %s to %s: %s", service, eid, err)

    def _track(self, coro: Coroutine[Any, Any, None]) -> asyncio.Task:
        task = self.hass.async_create_task(coro, "keyframe_lights preview", eager_start=True)
        self._tasks.add(task)
        task.add_done_callback(self._tasks.discard)
        return task
