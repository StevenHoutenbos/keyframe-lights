"""One controller per Light Group: drives its lights along the Active Timeline.

Owns the group's runtime state (on/off, Dimmer Level, Manual Hold, Timeline Pause)
and runs the update loop described in docs/plan.md ▸ Runtime behaviour. All maths
comes from the engine; this module only decides *when* to evaluate and send.

Manual Change detection is described in docs/adr/0002-manual-change-detection.md.
Every Manual Change is recorded with its source (manual_change.py): the last few are
kept, and the one that put the group (or a light) on Manual Hold is its hold cause.

Whenever the Timeline (re)takes control of the lights (Group Light on or adjusted,
resume from Timeline Pause, Reset Dimmer, Auto On, end of a Preview, a light back
from unavailable) the per-light bookkeeping is forgotten and every driven light is
sent its current target at once: while we were not driving, the lights may have been
changed, so what we last sent says nothing about where they are now (issue #28).
While a Preview runs (preview.py) the controller sends nothing and ignores its
lights' state reports.

A member light switched on from outside (its app, a Hue group, an automation) counts
as switching the Group Light on when the group is off, and is sent its target at once
when the group is on and the Timeline has it on; it is not a Manual Change (#42).
"""

from __future__ import annotations

import asyncio
import logging
from collections import OrderedDict
from collections.abc import Callable, Coroutine, Iterable
from dataclasses import dataclass, field, replace
from datetime import datetime, timedelta
from typing import TYPE_CHECKING, Any

from homeassistant.const import ATTR_ENTITY_ID, STATE_OFF, STATE_ON, STATE_UNAVAILABLE, STATE_UNKNOWN
from homeassistant.core import (
    CALLBACK_TYPE,
    Context,
    Event,
    EventStateChangedData,
    HomeAssistant,
    State,
    callback,
)
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers.event import (
    async_call_later,
    async_track_point_in_utc_time,
    async_track_state_change_event,
    async_track_time_interval,
)
from homeassistant.util import dt as dt_util

from . import manual_change
from .const import DOMAIN
from .engine import dimmer as dimmer_engine
from .engine import evaluate, throttle
from .engine import hold as hold_engine
from .engine import override as override_engine
from .engine import scene as scene_engine
from .engine.model import (
    DimmerState,
    Frame,
    HoldPolicy,
    LightGroup,
    LightSetting,
    ResolvedKeyframe,
    Segment,
    TransitionKind,
)

if TYPE_CHECKING:
    from .runtime import KeyframeLightsRuntime

_LOGGER = logging.getLogger(__name__)

# Regular updates to a group's lights are spread over this many seconds.
STAGGER_WINDOW_S = 1.0
# Transition for commands that must take effect now (Group Light, Auto On, Enforce,
# a light rejoining after being unavailable) unless a Fade dictates its own.
IMMEDIATE_TRANSITION_S = 1.0
# Crossfade into a Timeline that was just selected (or cleared back to Automatic).
SELECT_TRANSITION_S = 4.0
# After a command's transition should have finished, how long to keep treating
# intermediate state reports as the light still catching up. Hue bridges report
# intermediate and late states for several seconds.
SETTLE_GRACE_S = 10.0
# A deviating state report only becomes a Manual Change when the light still deviates
# this long afterwards; passing intermediate or late reports don't.
CONFIRM_S = 3.0
# Bulbs don't reproduce a colour exactly (a Hue bulb settles a few thousandths off the xy
# it was sent): a reported colour deviates only beyond this many visible thresholds.
MANUAL_COLOUR_TOLERANCE = 3.0
# How many of our own Context ids to remember.
MAX_CONTEXTS = 512
# Key of the group's Manual Hold release clock in hold_release_at (entity ids are the others).
GROUP_CLOCK = "group"

_NOT_THERE = (STATE_UNAVAILABLE, STATE_UNKNOWN)
OFF = LightSetting(on=False)


def occurrence_key(rk: ResolvedKeyframe) -> str:
    """Identifies one occurrence of a keyframe (that keyframe on that day)."""
    return f"{rk.timeline_id}/{rk.keyframe.id}/{rk.at.isoformat()}"


def transition_start(segment: Segment) -> datetime:
    """When the Transition into segment.next starts: Blend at previous.at, Fade at
    fade start (clipped to the gap)."""
    transition = segment.next.keyframe.transition
    if transition.kind == TransitionKind.FADE:
        return max(segment.previous.at, segment.next.at - timedelta(minutes=transition.fade_minutes))
    return segment.previous.at


def _iso(moment: datetime | None) -> str | None:
    return moment.isoformat() if moment is not None else None


def _full_value(setting: LightSetting) -> LightSetting:
    """rgb_color scaled so its brightest channel is 255. Brightness is separate, so HA
    reports rgb derived from xy/hs at full value: sent 251, 136, 57, a Hue bulb reports
    255, 140, 60. Only the hue and saturation of rgb_color mean anything."""
    rgb = setting.rgb_color
    if rgb is None or max(rgb) in (0, 255):
        return setting
    scale = 255 / max(rgb)
    return replace(setting, rgb_color=tuple(round(c * scale) for c in rgb))


def _as_reported(setting: LightSetting) -> LightSetting:
    """What a light reports after being sent `setting`: HA stores brightness in 255
    steps, which at the low end is more than the visibility threshold, and rgb at full
    value."""
    if not setting.on:
        return setting
    setting = _full_value(setting)
    if setting.brightness is None:
        return setting
    level = max(1, round(setting.brightness * 255 / 100))
    return replace(setting, brightness=level / 255 * 100)


@dataclass
class RestoreData:
    """Runtime state kept across restarts (via the Group Light's RestoreEntity)."""

    is_on: bool = False
    dimmer_position: float = 0.0
    held_group: bool = False
    held_lights: list[str] = field(default_factory=list)
    last_auto_on: str | None = None
    last_arrival: str | None = None
    selected_timeline_id: str | None = None  # None = Automatic (weekday assignment)
    # ManualChangeRecords (manual_change.py): what put the group / each light on hold,
    # and the most recent Manual Changes, newest first.
    hold_cause: dict[str, Any] | None = None
    held_light_causes: dict[str, dict[str, Any]] = field(default_factory=dict)
    manual_changes: list[dict[str, Any]] = field(default_factory=list)
    # OverrideSnapshot (engine/override.py) of a running Scene Override: its Scene id,
    # end time and what the restore brings back.
    scene_override: dict[str, Any] | None = None
    # Release time (ISO 8601) of each Manual Hold clock: GROUP_CLOCK or a held light (#62).
    hold_release_at: dict[str, str] = field(default_factory=dict)

    def as_dict(self) -> dict[str, Any]:
        return {
            "is_on": self.is_on,
            "dimmer_position": self.dimmer_position,
            "held_group": self.held_group,
            "held_lights": list(self.held_lights),
            "last_auto_on": self.last_auto_on,
            "last_arrival": self.last_arrival,
            "selected_timeline_id": self.selected_timeline_id,
            "hold_cause": self.hold_cause,
            "held_light_causes": dict(self.held_light_causes),
            "manual_changes": list(self.manual_changes),
            "scene_override": self.scene_override,
            "hold_release_at": dict(self.hold_release_at),
        }

    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> RestoreData:
        return cls(
            is_on=bool(data.get("is_on", False)),
            dimmer_position=float(data.get("dimmer_position", 0.0)),
            held_group=bool(data.get("held_group", False)),
            held_lights=list(data.get("held_lights", [])),
            last_auto_on=data.get("last_auto_on"),
            last_arrival=data.get("last_arrival"),
            selected_timeline_id=data.get("selected_timeline_id"),
            hold_cause=data.get("hold_cause") if isinstance(data.get("hold_cause"), dict) else None,
            held_light_causes={
                eid: record
                for eid, record in (data.get("held_light_causes") or {}).items()
                if isinstance(record, dict)
            },
            manual_changes=[r for r in data.get("manual_changes") or [] if isinstance(r, dict)][
                : manual_change.MAX_MANUAL_CHANGES
            ],
            scene_override=data.get("scene_override")
            if isinstance(data.get("scene_override"), dict)
            else None,
            hold_release_at={
                key: value
                for key, value in (data.get("hold_release_at") or {}).items()
                if isinstance(value, str)
            },
        )


@dataclass
class _Command:
    entity_id: str
    service: str
    data: dict[str, Any]
    target: LightSetting


class GroupController:
    """Drives one Light Group. Created and owned by KeyframeLightsRuntime."""

    def __init__(self, hass: HomeAssistant, runtime: KeyframeLightsRuntime, group: LightGroup) -> None:
        self.hass = hass
        self._runtime = runtime
        self.group = group

        # Group state
        self.is_on = False
        self.paused = False
        self.dimmer = DimmerState()
        self.held_group = False
        self.held_lights: set[str] = set()
        self.hold_cause: dict[str, Any] | None = None  # ManualChangeRecord behind held_group
        self.held_light_causes: dict[str, dict[str, Any]] = {}  # ... behind held_lights
        # Release time of each Manual Hold clock (#62): GROUP_CLOCK, or a held light's entity id.
        self.hold_release_at: dict[str, datetime] = {}
        self._hold_unsub: CALLBACK_TYPE | None = None
        self.manual_changes: list[dict[str, Any]] = []  # newest first
        self.frame: Frame | None = None
        self.selected_timeline_id: str | None = None  # None = Automatic (weekday assignment)
        self._last_auto_on: str | None = None
        self._last_arrival: str | None = None
        self._previews = 0  # running Previews that cover this group's lights
        # Scene Override (engine/override.py): the snapshot while it runs, its timer, and the
        # saved states of held lights that were unavailable when the restore ran.
        self.override: override_engine.OverrideSnapshot | None = None
        self._override_unsub: CALLBACK_TYPE | None = None
        self._deferred_restore: dict[str, LightSetting] = {}

        # Per-light bookkeeping
        self._last_sent: dict[str, LightSetting] = {}
        self._flight_from: dict[str, LightSetting] = {}
        self._in_flight_until: dict[str, datetime] = {}
        self._contexts: OrderedDict[str, None] = OrderedDict()
        # Deviating reports waiting for confirmation: entity_id -> (cancel, event, last_sent)
        self._pending: dict[str, tuple[CALLBACK_TYPE, Event[EventStateChangedData], LightSetting]] = {}

        self._restored = False
        self._started = False
        self._listeners: list[Callable[[], None]] = []
        self._unsub_interval: CALLBACK_TYPE | None = None
        self._unsub_state: CALLBACK_TYPE | None = None
        self._unsub_point: CALLBACK_TYPE | None = None
        self._tasks: set[asyncio.Task] = set()
        self._stagger_task: asyncio.Task | None = None
        self._stagger_pending: set[str] = set()

    # --- lifecycle -----------------------------------------------------------

    @callback
    def async_restore(self, data: RestoreData | None = None, *, paused: bool | None = None) -> None:
        """Apply state restored by the entities. Ignored once the loop is running
        (e.g. an entity added after the group was created at runtime)."""
        if self._started:
            return
        if data is not None:
            self._restored = True
            self.is_on = data.is_on
            self.dimmer = DimmerState(position=data.dimmer_position)
            self.held_group = data.held_group
            self.held_lights = set(data.held_lights) & set(self.group.lights)
            self.hold_cause = data.hold_cause if self.held_group else None
            self.held_light_causes = {
                eid: record for eid, record in data.held_light_causes.items() if eid in self.held_lights
            }
            self.hold_release_at = self._release_times_from_data(data)
            self._start_missing_clocks()
            self.manual_changes = list(data.manual_changes)
            self._last_auto_on = data.last_auto_on
            self._last_arrival = data.last_arrival
            self.selected_timeline_id = data.selected_timeline_id
            self.override = self._override_from_data(data.scene_override)
        if paused is not None:
            self.paused = paused

    @staticmethod
    def _override_from_data(data: dict[str, Any] | None) -> override_engine.OverrideSnapshot | None:
        if data is None:
            return None
        try:
            return override_engine.OverrideSnapshot.from_dict(data)
        except (KeyError, TypeError, ValueError):
            _LOGGER.warning("Keyframe Lights: discarding an unreadable Scene Override of a Light Group")
            return None

    def restore_data(self) -> RestoreData:
        return RestoreData(
            is_on=self.is_on,
            dimmer_position=self.dimmer.position,
            held_group=self.held_group,
            held_lights=sorted(self.held_lights),
            last_auto_on=self._last_auto_on,
            last_arrival=self._last_arrival,
            selected_timeline_id=self.selected_timeline_id,
            hold_cause=self.hold_cause,
            held_light_causes=dict(self.held_light_causes),
            manual_changes=list(self.manual_changes),
            scene_override=self.override.to_dict() if self.override is not None else None,
            hold_release_at={key: release.isoformat() for key, release in self.hold_release_at.items()},
        )

    @callback
    def async_start(self) -> None:
        if self._started:
            return
        if not self._restored:
            # A brand-new group starts in whatever state its lights are in.
            self.is_on = any(self._light_state(eid) == STATE_ON for eid in self.group.lights)
        if self.selected_timeline_id not in (None, *self.group.timelines):
            self.selected_timeline_id = None  # the selected Timeline was deleted while we were not running
        if self.override is not None and self.override.scene_id not in self.group.scenes:
            self._end_override_of_deleted_scene()
        self._started = True
        self._subscribe()
        # A Manual Hold whose release passed while Home Assistant was down releases at once.
        if released := self._expire_holds(dt_util.now()):
            self._track(self._async_send_released(released))
        self._async_resume_override()
        self._async_tick()

    @callback
    def async_stop(self) -> None:
        self._started = False
        for unsub in (self._unsub_interval, self._unsub_state, self._unsub_point):
            if unsub is not None:
                unsub()
        self._unsub_interval = self._unsub_state = self._unsub_point = None
        self._cancel_override_timer()
        self._cancel_hold_timer()
        for task in list(self._tasks):
            task.cancel()
        self._tasks.clear()
        self._stagger_task = None
        for eid in list(self._pending):
            self._cancel_pending(eid)

    @callback
    def async_update_group(self, group: LightGroup) -> None:
        """A new version of the group was saved; keep runtime state."""
        removed = set(self.group.lights) - set(group.lights)
        if self.override is not None and self.override.scene_id not in group.scenes:
            self._end_override_of_deleted_scene()
        self.group = group
        if not self._clocks_on():
            self.hold_release_at.clear()  # 0 minutes (or Enforce): Manual Holds never release on their own
            self._sync_hold_timer()
        else:
            # Holds that started while the minutes were 0 get a full clock from now.
            self._start_missing_clocks()
        for eid in removed:
            self._forget_light(eid)
            self._release_light(eid)
        dropped = self._drop_deleted_selection()
        if self._started:
            self._subscribe()
            if dropped:
                self._track(self._async_timeline_changed())
            else:
                self._async_tick()
        self._notify()

    def _subscribe(self) -> None:
        if self._unsub_interval is not None:
            self._unsub_interval()
        if self._unsub_state is not None:
            self._unsub_state()
        interval = timedelta(seconds=max(1, self.group.update_interval_s))
        self._unsub_interval = async_track_time_interval(
            self.hass, self._async_interval, interval, name=f"keyframe_lights {self.group.id} update"
        )
        self._unsub_state = async_track_state_change_event(
            self.hass, list(self.group.lights), self._async_member_changed
        )

    # --- listeners -----------------------------------------------------------

    @callback
    def async_add_listener(self, listener: Callable[[], None]) -> CALLBACK_TYPE:
        self._listeners.append(listener)

        @callback
        def _remove() -> None:
            if listener in self._listeners:
                self._listeners.remove(listener)

        return _remove

    @callback
    def _notify(self) -> None:
        for listener in list(self._listeners):
            listener()

    # --- status ----------------------------------------------------------------

    @property
    def displayed_brightness(self) -> float | None:
        frame = self._shown_frame()
        if frame is None:
            return None
        try:
            return dimmer_engine.displayed_brightness(frame, self.dimmer)
        except Exception:
            _LOGGER.exception("displayed_brightness failed for %s", self.group.id)
            return None

    def _shown_frame(self) -> Frame | None:
        """The frame the Group Light shows: the Scene's while a Scene Override runs."""
        if self.frame is None or self.override is None:
            return self.frame
        return replace(self.frame, lights=self._scene_lights(self.override.scene_id))

    @property
    def scene_override_name(self) -> str | None:
        if self.override is None:
            return None
        scene = self.group.scenes.get(self.override.scene_id)
        return scene.name if scene else None

    @property
    def scene_override_until(self) -> datetime | None:
        return self.override.until if self.override is not None else None

    @property
    def active_timeline_id(self) -> str | None:
        return self.frame.segment.previous.timeline_id if self.frame else None

    @property
    def previous_keyframe_id(self) -> str | None:
        return self.frame.segment.previous.keyframe.id if self.frame else None

    @property
    def next_keyframe_id(self) -> str | None:
        return self.frame.segment.next.keyframe.id if self.frame else None

    @property
    def active_timeline_name(self) -> str | None:
        timeline = self.group.timelines.get(self.active_timeline_id or "")
        return timeline.name if timeline else None

    @property
    def selected_timeline_name(self) -> str | None:
        timeline = self.group.timelines.get(self.selected_timeline_id or "")
        return timeline.name if timeline else None

    @property
    def next_keyframe_at(self) -> datetime | None:
        return self.frame.segment.next.at if self.frame else None

    @property
    def next_keyframe_scene_name(self) -> str | None:
        if self.frame is None:
            return None
        scene = self.group.scenes.get(self.frame.segment.next.keyframe.scene_id)
        return scene.name if scene else None

    def status(self) -> dict[str, Any]:
        return {
            "selected_timeline_id": self.selected_timeline_id,
            "is_on": self.is_on,
            "paused": self.paused,
            "dimmer_position": self.dimmer.position,
            "displayed_brightness": self.displayed_brightness,
            "manual_hold": {"group": self.held_group, "lights": sorted(self.held_lights)},
            "active_timeline_id": self.active_timeline_id,
            "previous_keyframe_id": self.previous_keyframe_id,
            "next_keyframe_id": self.next_keyframe_id,
            "previewing": self.previewing,
            "hold_cause": self.hold_cause,
            "held_light_causes": dict(self.held_light_causes),
            "manual_changes": list(self.manual_changes),
            "hold_release_at": {
                "group": _iso(self.hold_release_at.get(GROUP_CLOCK)) if self.held_group else None,
                "lights": {eid: _iso(self.hold_release_at.get(eid)) for eid in sorted(self.held_lights)},
            },
        }

    @property
    def manual_hold_until(self) -> datetime | None:
        """When the whole Light Group is back on the Timeline: the latest release among the
        current holds, or None (no hold, or a hold that never releases on its own)."""
        keys = ([GROUP_CLOCK] if self.held_group else []) + sorted(self.held_lights)
        if not keys:
            return None
        return hold_engine.latest_release(self.hold_release_at.get(key) for key in keys)

    @property
    def hold_record(self) -> dict[str, Any] | None:
        """The Manual Change behind the Manual Hold: the group's, else the most recently
        held light's."""
        if self.hold_cause is not None:
            return self.hold_cause
        if self.held_light_causes:
            return max(self.held_light_causes.values(), key=lambda record: record.get("at") or "")
        return None

    @property
    def manual_hold_cause(self) -> str | None:
        """Summary of what caused the Manual Hold."""
        record = self.hold_record
        return record.get("summary") if record else None

    @property
    def previewing(self) -> bool:
        return self._previews > 0

    # --- Group Light / Timeline Pause ----------------------------------------

    async def async_turn_on(
        self,
        brightness_pct: float | None = None,
        transition: float | None = None,
        context: Context | None = None,
    ) -> None:
        """Group Light turned on or dimmed. Hands every light back to the Timeline."""
        self._end_override("the Group Light was adjusted")
        now = dt_util.now()
        frame = self._evaluate(now)
        if not self.is_on:
            self.is_on = True
            self.dimmer = DimmerState()  # Dimmer Reset when switched back on
        if brightness_pct is not None and frame is not None:
            self.dimmer = dimmer_engine.state_for_requested_brightness(frame, brightness_pct)
        self._release_holds()
        await self._async_take_control(now, transition, context=context)
        self._notify()

    async def async_turn_off(self, transition: float | None = None, context: Context | None = None) -> None:
        """Group Light turned off: all members off; the Timeline keeps evaluating."""
        self._end_override("the Group Light was switched off")
        self.is_on = False
        self._release_holds()
        self._cancel_stagger()
        t = IMMEDIATE_TRANSITION_S if transition is None else transition
        ids = [eid for eid in self.group.lights if self._available(eid)]
        commands = [self._command(eid, OFF, t) for eid in ids]
        await self._async_send_now(commands, t, parent=context)
        self._notify()

    async def async_set_paused(self, paused: bool) -> None:
        """Timeline Pause. Resuming catches the lights up straight away (or, when a Scene
        Override ran out meanwhile, restores them)."""
        if self.paused == paused:
            return
        self.paused = paused
        if not paused:
            if self._override_due(dt_util.now()):
                await self._async_end_override_with_restore()
            else:
                self._async_tick(take_control=True)
        self._notify()

    # --- Timeline selection ------------------------------------------------------

    async def async_select_timeline(
        self, timeline_id: str | None, turn_on: bool = False, context: Context | None = None
    ) -> None:
        """Select a Timeline as the Active Timeline until cleared (None = Automatic, the
        weekday assignment). Ends every Manual Hold and does a Dimmer Reset; the lights
        crossfade into the new Timeline. A group that is off stays off unless `turn_on`.
        Raises KeyError for a Timeline the group does not have."""
        if timeline_id is not None and timeline_id not in self.group.timelines:
            raise KeyError(timeline_id)
        self._end_override("a Timeline was selected or cleared")
        self.selected_timeline_id = timeline_id
        self.dimmer = DimmerState()
        self._release_holds()
        if turn_on:
            self.is_on = True
        await self._async_timeline_changed(context, send=turn_on or not self.paused)

    def _drop_deleted_selection(self) -> bool:
        """The selected Timeline no longer exists: back to Automatic, as if cleared.
        True when that happened."""
        if self.selected_timeline_id in (None, *self.group.timelines):
            return False
        _LOGGER.info(
            "Keyframe Lights: %s: selected Timeline %s was deleted, back to Automatic",
            self.group.id,
            self.selected_timeline_id,
        )
        self.selected_timeline_id = None
        self.dimmer = DimmerState()
        self._release_holds()
        return True

    async def _async_timeline_changed(self, context: Context | None = None, send: bool = True) -> None:
        """The Active Timeline changed by selection: the keyframes already reached or
        reached on the way (arrival, Auto On) are not events, then the lights crossfade."""
        now = dt_util.now()
        frame = self._evaluate(now)
        if frame is not None:
            segment = frame.segment
            self._last_arrival = occurrence_key(segment.previous)
            if segment.next.keyframe.auto_on and now >= transition_start(segment):
                self._last_auto_on = occurrence_key(segment.next)
            if send and self._started and self.is_on and not self.previewing:
                await self._async_take_control(now, SELECT_TRANSITION_S, context=context)
        if self._started:
            self._async_tick()
        self._notify()

    # --- Preview (preview.py) ----------------------------------------------------

    @callback
    def async_begin_preview(self) -> None:
        """A Preview drives (some of) this group's lights: stop sending and stop
        detecting Manual Changes until async_end_preview."""
        self._previews += 1
        if self._previews == 1:
            self._cancel_stagger()
            self._notify()

    async def async_end_preview(self) -> set[str]:
        """The Preview ended. When the Timeline is driving the group (on, not paused,
        not on Manual Hold) it takes control again right away. Returns the lights it
        drives now; the Preview restores the others to how it found them."""
        if self._previews == 0:
            return set()
        self._previews -= 1
        if self._previews:
            return set(self.group.lights)  # another Preview still has them
        self._notify()
        if not self._started:
            return set()
        now = dt_util.now()
        self._forget_lights()
        if self._override_due(now) and not self.paused:
            driven = await self._async_end_override_with_restore()
            self._notify()
            return driven
        if self.paused or not self.is_on or self.held_group or self._evaluate(now) is None:
            return set()
        driven = {eid for eid in self.group.lights if eid not in self.held_lights and self._available(eid)}
        await self._async_take_control(now, None)
        self._notify()
        return driven

    async def async_reset(self) -> None:
        """With a Scene Override running: end it with restore. Otherwise hand the group
        back to the Timeline: Dimmer Reset and every Manual Hold ends, and the Timeline
        takes control right away when it is driving the group. This is what the Lovelace
        card's Reset does."""
        if self.override is not None:
            if self._driving():
                await self._async_end_override_with_restore()
            else:
                # Paused or previewing: nothing is sent until then, so the restore is
                # due at once and runs when the Pause or Preview ends.
                self.override = replace(self.override, until=dt_util.now())
                self._cancel_override_timer()
            self._notify()
            return
        self.dimmer = DimmerState()
        await self.async_release_hold()

    # --- Scene Override (apply_scene; engine/override.py) ---------------------------------

    def scene_id_for(self, reference: str) -> str:
        """The id of the group's Scene named or identified by `reference`."""
        if reference in self.group.scenes:
            return reference
        for scene in self.group.scenes.values():
            if scene.name.casefold() == reference.casefold():
                return scene.id
        raise ServiceValidationError(
            translation_domain=DOMAIN,
            translation_key="unknown_scene",
            translation_placeholders={"scene": reference, "group": self.group.name},
        )

    async def async_apply_scene(
        self,
        scene_id: str,
        duration_s: float,
        transition_s: float,
        return_transition_s: float,
        context: Context | None = None,
    ) -> None:
        """Show a Scene on every light for `duration_s`, then restore (Scene Override).
        While one runs, calling again replaces the Scene and restarts the timer; the
        snapshot of the first call is kept. Raises KeyError for an unknown Scene."""
        if scene_id not in self.group.scenes:
            raise KeyError(scene_id)
        now = dt_util.now()
        until = override_engine.end_time(now, duration_s)
        self._evaluate(now)
        if self.override is None:
            self.override = override_engine.OverrideSnapshot(
                scene_id=scene_id,
                until=until,
                return_transition=return_transition_s,
                was_on=self.is_on,
                dimmer_position=self.dimmer.position,
                held_group=self.held_group,
                held_lights=tuple(sorted(self.held_lights)),
                hold_cause=self.hold_cause,
                held_light_causes=dict(self.held_light_causes),
                saved=self._saved_states(),
            )
            # Manual Holds end and the Dimmer Level goes neutral, so the Scene shows as
            # authored; a group that was off is switched on for the duration.
            self.is_on = True
            self.dimmer = DimmerState()
            self._release_holds()
        else:
            self.override = replace(
                self.override, scene_id=scene_id, until=until, return_transition=return_transition_s
            )
        self._schedule_override_timer()
        if self._driving():
            await self._async_apply_now(now, transition_s, context=context)
        self._notify()

    def _override_due(self, now: datetime) -> bool:
        return self.override is not None and override_engine.is_due(self.override.until, now)

    def _driving(self) -> bool:
        """The Timeline (or a Scene Override) may send commands to the lights now."""
        return self._started and self.is_on and not self.paused and not self.previewing

    def _saved_states(self) -> dict[str, LightSetting]:
        """Each reachable member light's state as it is now (for a restore)."""
        saved: dict[str, LightSetting] = {}
        for eid in self.group.lights:
            state = self.hass.states.get(eid)
            if state is not None and self._available(eid):
                saved[eid] = self._observed(state)
        return saved

    def _scene_lights(self, scene_id: str) -> dict[str, LightSetting]:
        """Resolved Light Settings of the group's lights for one Scene (limited to what
        each light can show, as for any Scene)."""
        scene = self.group.scenes.get(scene_id)
        if scene is None:
            return {}
        return {
            eid: scene_engine.resolve_light_setting(scene, eid, self._runtime.capabilities(eid))
            for eid in self.group.lights
        }

    def _end_override(self, reason: str) -> None:
        """End the Scene Override without restore: whoever acted last wins."""
        if self.override is None:
            return
        _LOGGER.debug("%s: Scene Override ended without restore: %s", self.group.id, reason)
        self.override = None
        self._cancel_override_timer()

    def _end_override_of_deleted_scene(self) -> None:
        assert self.override is not None
        scene = self.group.scenes.get(self.override.scene_id)
        name = scene.name if scene is not None else self.override.scene_id
        _LOGGER.info(
            "Keyframe Lights: %s: applied Scene %s was deleted, its override ended without restore",
            self.group.name,
            name,
        )
        self._end_override("the applied Scene was deleted")

    def _schedule_override_timer(self) -> None:
        self._cancel_override_timer()
        if self.override is None:
            return
        self._override_unsub = async_track_point_in_utc_time(
            self.hass, self._async_override_timer, dt_util.as_utc(self.override.until)
        )

    def _cancel_override_timer(self) -> None:
        if self._override_unsub is not None:
            self._override_unsub()
            self._override_unsub = None

    @callback
    def _async_override_timer(self, _now: datetime) -> None:
        self._override_unsub = None
        if self.override is None or not self._started:
            return
        if not self._override_due(dt_util.now()):
            self._schedule_override_timer()
            return
        if self._driving():
            self._track(self._async_end_override_with_restore())
        # Paused or previewing: the restore runs when that ends (resume / Preview end).

    @callback
    def _async_resume_override(self) -> None:
        """After a restart: a Scene Override whose end passed is restored at once; one
        still running is re-applied and its timer goes on."""
        if self.override is None:
            return
        now = dt_util.now()
        if self._override_due(now):
            if self._driving():
                self._track(self._async_end_override_with_restore())
            return
        self._schedule_override_timer()
        if self._driving():
            self._evaluate(now)
            self._track(self._async_apply_now(now, IMMEDIATE_TRANSITION_S))

    async def _async_end_override_with_restore(self) -> set[str]:
        """End the Scene Override and put everything back as it was when it started:
        Timeline followers rejoin the Timeline at its frame for now, held lights get their
        saved states back and are held again, Dimmer Level and a group that was off are
        restored. Returns the lights sent a command."""
        snapshot = self.override
        if snapshot is None:
            return set()
        self.override = None
        self._cancel_override_timer()
        self._cancel_stagger()
        members = tuple(self.group.lights)
        available = frozenset(eid for eid in members if self._available(eid))
        plan = override_engine.plan_restore(snapshot, members, available)
        self._forget_lights()
        self.dimmer = DimmerState(position=snapshot.dimmer_position)
        transition = snapshot.return_transition
        if not snapshot.was_on:
            self.is_on = False
            self._release_holds()
            commands = [self._command(eid, OFF, transition) for eid in plan.switch_off]
            await self._async_send_now(commands, transition)
            self._notify()
            return {command.entity_id for command in commands}

        self.is_on = True
        held_lights = set(snapshot.held_lights) & set(members)
        self.held_group = snapshot.held_group
        self.hold_cause = snapshot.hold_cause if snapshot.held_group else None
        self.held_lights = held_lights
        self.held_light_causes = {
            eid: record for eid, record in snapshot.held_light_causes.items() if eid in held_lights
        }
        # Held again with fresh clocks: none ran during the override (#62).
        self.hold_release_at = {}
        if self.held_group:
            self._start_clock(GROUP_CLOCK)
        for eid in held_lights:
            self._start_clock(eid)
        self._sync_hold_timer()
        self._deferred_restore = {eid: snapshot.saved[eid] for eid in plan.deferred if eid in snapshot.saved}
        now = dt_util.now()
        frame = self._evaluate(now)
        commands: list[_Command] = []
        for eid, setting in plan.saved.items():
            commands.append(self._command(eid, setting, transition))
        if frame is not None:
            caps = {eid: self._runtime.capabilities(eid) for eid in members}
            timeline = dimmer_engine.apply_dimmer(frame, self.dimmer, self.group, caps).lights
            for eid in plan.timeline:
                if (target := timeline.get(eid)) is not None:
                    commands.append(self._command(eid, target, transition))
        await self._async_send_now(commands, transition)
        self._notify()
        return {command.entity_id for command in commands}

    async def async_release_hold(self, entity_id: str | None = None) -> None:
        """End the group's Manual Hold (or only that light's): the Timeline takes control
        of the released lights right away when it is driving the group."""
        if entity_id is None:
            self._release_holds()
        else:
            self._release_light(entity_id)
        self._notify()
        if not self._started or not self.is_on or self.paused or self.previewing or self.held_group:
            return
        now = dt_util.now()
        if self._evaluate(now) is None:
            return
        if entity_id is None:
            await self._async_take_control(now, None)
        else:
            self._forget_light(entity_id)
            await self._async_apply_now(now, None, [entity_id])
        self._notify()

    @callback
    def async_claim_context(self, context: Context) -> None:
        """Treat state changes caused by `context` (a Preview's commands) as ours."""
        self._remember_context(context)

    # --- update loop -----------------------------------------------------------

    @callback
    def async_refresh(self) -> None:
        """Evaluate now (e.g. after the home location changed)."""
        self._async_tick()

    @callback
    def _async_interval(self, _now: datetime) -> None:
        self._async_tick()

    @callback
    def _async_point(self, _now: datetime) -> None:
        self._unsub_point = None
        self._async_tick()

    def _evaluate(self, now: datetime) -> Frame | None:
        caps = {eid: self._runtime.capabilities(eid) for eid in self.group.lights}
        try:
            self.frame = evaluate.evaluate_group(
                self.group,
                now,
                self._runtime.location,
                caps,
                self.selected_timeline_id,
            )
        except Exception:
            _LOGGER.exception("Evaluating Light Group %s failed", self.group.id)
            self.frame = None
        return self.frame

    @callback
    def _async_tick(self, take_control: bool = False) -> None:
        """Evaluate and send visible changes. With take_control (or at a Reset Dimmer
        keyframe) every driven light is sent its target now instead."""
        if not self._started:
            return
        now = dt_util.now()
        frame = self._evaluate(now)
        if frame is not None:
            take_control = self._handle_arrival(frame) or take_control
            if take_control:
                self._forget_lights()
            driving = not self.paused and not self.previewing and not self._handle_auto_on(frame, now)
            if driving and self.is_on and not self.held_group:
                if take_control:
                    self._track(self._async_take_control(now, None))
                else:
                    self._update_lights(now)
            self._schedule_next_event(frame.segment, now)
        self._notify()

    def _handle_arrival(self, frame: Frame) -> bool:
        """Reset Dimmer at keyframe arrival: Dimmer Reset + release all Manual Holds.
        True when it happened (the Timeline then takes control of every light)."""
        previous = frame.segment.previous
        key = occurrence_key(previous)
        if key == self._last_arrival:
            return False
        self._last_arrival = key
        if not previous.keyframe.reset_dimmer:
            return False
        if self.override is not None:
            # A Scene Override is not ended by a keyframe, and its Dimmer Level is neutral anyway.
            _LOGGER.debug(
                "%s: keyframe %s does not reset the dimmer during a Scene Override",
                self.group.id,
                previous.keyframe.id,
            )
            return False
        _LOGGER.debug("%s: keyframe %s resets the dimmer", self.group.id, previous.keyframe.id)
        self.dimmer = DimmerState()
        self._release_holds()
        return True

    def _handle_auto_on(self, frame: Frame, now: datetime) -> bool:
        """Auto On once per occurrence of the arriving keyframe. True when it fired."""
        segment = frame.segment
        if not segment.next.keyframe.auto_on or now < transition_start(segment):
            return False
        key = occurrence_key(segment.next)
        if key == self._last_auto_on:
            return False
        self._last_auto_on = key
        if self.is_on or self.override is not None:  # a Scene Override keeps the group on
            return False
        _LOGGER.debug("%s: Auto On for keyframe %s", self.group.id, segment.next.keyframe.id)
        self.is_on = True
        self.dimmer = DimmerState()
        self._release_holds()
        if not self.previewing:
            self._track(self._async_take_control(now, None))
        return True

    def _targets(self, now: datetime) -> tuple[Frame, float, bool] | None:
        """(targets after the dimmer, transition seconds, in_fade).

        Inside a Fade the light gets the Fade's end state once, with the remaining
        Fade time as its transition, so the bulb performs the Fade itself.
        """
        frame = self.frame
        if frame is None:
            return None
        if self.override is not None:
            # A Scene Override drives the lights (neutral Dimmer Level, no Fades).
            return (
                replace(frame, lights=self._scene_lights(self.override.scene_id)),
                float(self.group.update_interval_s),
                False,
            )
        segment = frame.segment
        # The dimmer's result is limited to what each light can show, so what we send
        # is what it reports back (otherwise: a false Manual Change).
        caps = {eid: self._runtime.capabilities(eid) for eid in self.group.lights}
        if segment.next.keyframe.transition.kind == TransitionKind.FADE and (
            transition_start(segment) <= now < segment.next.at
        ):
            end = evaluate.frame_for_segment(self.group, segment, segment.next.at, caps)
            remaining = (segment.next.at - now).total_seconds()
            return dimmer_engine.apply_dimmer(end, self.dimmer, self.group, caps), max(0.0, remaining), True
        targets = dimmer_engine.apply_dimmer(frame, self.dimmer, self.group, caps)
        return targets, float(self.group.update_interval_s), False

    def _update_lights(self, now: datetime) -> None:
        """Regular update: send visible changes, staggered (Fades go immediately)."""
        result = self._targets(now)
        if result is None:
            return
        targets, transition_s, in_fade = result
        self._cancel_stagger()
        commands = []
        for eid in self.group.lights:
            if eid in self.held_lights or not self._available(eid):
                continue
            target = targets.lights.get(eid)
            if target is None or not throttle.is_visible_change(self._last_sent.get(eid), target):
                continue
            commands.append(self._command(eid, target, transition_s))
        if not commands:
            return
        if in_fade:
            self._track(self._async_send_now(commands, transition_s))
        else:
            self._stagger_task = self._track(self._async_send_staggered(commands, transition_s))

    async def _async_take_control(
        self, now: datetime, transition: float | None, context: Context | None = None
    ) -> None:
        """The Timeline (re)takes control: forget what was sent before (the lights may
        have been changed meanwhile) and send every driven light its target now."""
        self._forget_lights()
        await self._async_apply_now(now, transition, context=context)

    async def _async_apply_now(
        self,
        now: datetime,
        transition: float | None,
        entity_ids: Iterable[str] | None = None,
        context: Context | None = None,
    ) -> None:
        """Send the current targets right away to the given (default: all available,
        not held) lights, whether or not they changed visibly."""
        result = self._targets(now)
        if result is None:
            return
        targets, transition_s, in_fade = result
        if not in_fade:
            transition_s = IMMEDIATE_TRANSITION_S if transition is None else transition
        # A staggered update still in progress is superseded; lights it had not
        # reached yet get their turn at the next update.
        self._cancel_stagger()
        ids = list(self.group.lights) if entity_ids is None else list(entity_ids)
        commands = [
            self._command(eid, targets.lights[eid], transition_s)
            for eid in ids
            if eid in targets.lights and eid not in self.held_lights and self._available(eid)
        ]
        await self._async_send_now(commands, transition_s, parent=context)

    def _schedule_next_event(self, segment: Segment, now: datetime) -> None:
        """Wake up exactly at the next Fade start or keyframe arrival."""
        if self._unsub_point is not None:
            self._unsub_point()
            self._unsub_point = None
        candidates = [segment.next.at, transition_start(segment)]
        upcoming = [t for t in candidates if t > now]
        if upcoming:
            self._unsub_point = async_track_point_in_utc_time(
                self.hass, self._async_point, dt_util.as_utc(min(upcoming))
            )

    # --- sending ---------------------------------------------------------------

    def _command(self, eid: str, target: LightSetting, transition_s: float) -> _Command:
        service, data = throttle.service_call(target, self._runtime.capabilities(eid), transition_s)
        state = self.hass.states.get(eid)
        # Refined in _async_call with the state at the moment the command goes out.
        self._flight_from[eid] = (
            self._observed(state) if state is not None else self._last_sent.get(eid, target)
        )
        self._last_sent[eid] = target
        self._cancel_pending(eid)  # our new command supersedes any report awaiting confirmation
        return _Command(eid, service, data, target)

    def _new_context(self, parent: Context | None = None) -> Context:
        context = Context(parent_id=parent.id if parent else None)
        self._remember_context(context)
        return context

    def _remember_context(self, context: Context) -> None:
        self._contexts[context.id] = None
        while len(self._contexts) > MAX_CONTEXTS:
            self._contexts.popitem(last=False)

    def is_own_context(self, context: Context | None) -> bool:
        if context is None:
            return False
        return context.id in self._contexts or (
            context.parent_id is not None and context.parent_id in self._contexts
        )

    def _mark_in_flight(self, eid: str, delay_s: float, transition_s: float) -> None:
        self._in_flight_until[eid] = dt_util.utcnow() + timedelta(
            seconds=delay_s + transition_s + SETTLE_GRACE_S
        )

    async def _async_send_now(
        self, commands: list[_Command], transition_s: float, parent: Context | None = None
    ) -> None:
        if not commands:
            return
        context = self._new_context(parent)
        for command in commands:
            self._mark_in_flight(command.entity_id, 0.0, transition_s)
        await asyncio.gather(*(self._async_call(command, context) for command in commands))

    async def _async_send_staggered(self, commands: list[_Command], transition_s: float) -> None:
        context = self._new_context()
        step = STAGGER_WINDOW_S / len(commands)
        for index, command in enumerate(commands):
            self._mark_in_flight(command.entity_id, index * step, transition_s)
        self._stagger_pending = {command.entity_id for command in commands}
        for index, command in enumerate(commands):
            if index and step > 0:
                await asyncio.sleep(step)
            self._stagger_pending.discard(command.entity_id)
            self._track(self._async_call(command, context))

    async def _async_call(self, command: _Command, context: Context) -> None:
        if self.previewing:
            return  # a Preview has the lights
        # The in-flight window covers the move from where the light actually is when
        # the command goes out (a staggered command leaves up to ~1 s after it was made).
        if (state := self.hass.states.get(command.entity_id)) is not None and state.state not in _NOT_THERE:
            self._flight_from[command.entity_id] = self._observed(state)
        try:
            await self.hass.services.async_call(
                "light",
                command.service,
                {**command.data, ATTR_ENTITY_ID: command.entity_id},
                blocking=True,
                context=context,
            )
        except Exception as err:  # noqa: BLE001 - one bad light must not stop the group
            _LOGGER.warning(
                "Keyframe Lights could not send %s to %s: %s", command.service, command.entity_id, err
            )
            # The light never got it: comparing its reports with it would make a false
            # Manual Change, and the next update must send it again.
            if self._last_sent.get(command.entity_id) is command.target:
                self._forget_light(command.entity_id)

    def _track(self, coro: Coroutine[Any, Any, None]) -> asyncio.Task:
        task = self.hass.async_create_task(coro, f"keyframe_lights {self.group.id}", eager_start=True)
        self._tasks.add(task)
        task.add_done_callback(self._tasks.discard)
        return task

    def _cancel_stagger(self) -> None:
        if self._stagger_task is not None and not self._stagger_task.done():
            self._stagger_task.cancel()
            # Not sent after all: forget them so the next update sends them again.
            for eid in self._stagger_pending:
                self._forget_light(eid)
        self._stagger_pending = set()
        self._stagger_task = None

    # --- member lights -----------------------------------------------------------

    def _light_state(self, eid: str) -> str | None:
        state = self.hass.states.get(eid)
        return None if state is None else state.state

    def _available(self, eid: str) -> bool:
        return self._light_state(eid) not in (None, *_NOT_THERE)

    @staticmethod
    def _observed(state: State) -> LightSetting:
        if state.state in _NOT_THERE:
            return OFF
        return scene_engine.capture_light_setting(state.state, dict(state.attributes))

    def _forget_light(self, eid: str) -> None:
        self._cancel_pending(eid)
        self._last_sent.pop(eid, None)
        self._flight_from.pop(eid, None)
        self._in_flight_until.pop(eid, None)

    def _forget_lights(self) -> None:
        for eid in self.group.lights:
            self._forget_light(eid)

    def _release_holds(self) -> None:
        self.held_group = False
        self.held_lights.clear()
        self.hold_cause = None
        self.held_light_causes.clear()
        self._deferred_restore.clear()
        self.hold_release_at.clear()
        self._sync_hold_timer()

    def _release_light(self, eid: str) -> None:
        self.held_lights.discard(eid)
        self.held_light_causes.pop(eid, None)
        self._deferred_restore.pop(eid, None)
        self.hold_release_at.pop(eid, None)
        self._sync_hold_timer()

    # --- Manual Hold release clocks (#62; engine/hold.py) -------------------------------

    def _clocks_on(self) -> bool:
        """Holds release on their own: Hold Light or Hold Group with minutes set (not Enforce)."""
        return hold_engine.starts_clock(self.group.hold_release_minutes) and (
            self.group.hold_policy != HoldPolicy.ENFORCE
        )

    def _start_clock(self, key: str) -> None:
        if key in self.hold_release_at or not self._clocks_on():
            return
        self.hold_release_at[key] = hold_engine.release_at(dt_util.now(), self.group.hold_release_minutes)

    def _start_missing_clocks(self) -> None:
        """Every current hold without a clock gets a full one from now (#62). Holds that
        already have one keep it."""
        if not self._clocks_on():
            return
        if self.held_group:
            self._start_clock(GROUP_CLOCK)
        for eid in sorted(self.held_lights):
            self._start_clock(eid)
        self._sync_hold_timer()

    def _restart_clock(self, key: str) -> None:
        """Activity on a held light: its clock starts again from now."""
        if key not in self.hold_release_at:
            return
        self.hold_release_at[key] = hold_engine.release_at(dt_util.now(), self.group.hold_release_minutes)
        self._sync_hold_timer()
        self._notify()  # the Group Light's manual_hold_until

    def _release_times_from_data(self, data: RestoreData) -> dict[str, datetime]:
        """The stored release times of holds that are still there (none when the clocks
        are off now)."""
        times: dict[str, datetime] = {}
        if not self._clocks_on():
            return times
        for key, value in data.hold_release_at.items():
            if (key == GROUP_CLOCK and self.held_group) or key in self.held_lights:
                try:
                    times[key] = datetime.fromisoformat(value)
                except ValueError:
                    _LOGGER.warning("Keyframe Lights: %s: unreadable Manual Hold release time", self.group.id)
        return times

    def _sync_hold_timer(self) -> None:
        """One timer, at the earliest release."""
        self._cancel_hold_timer()
        if not self._started:
            return
        if (next_at := hold_engine.earliest(self.hold_release_at.values())) is not None:
            self._hold_unsub = async_track_point_in_utc_time(
                self.hass, self._async_hold_timer, dt_util.as_utc(next_at)
            )

    def _cancel_hold_timer(self) -> None:
        if self._hold_unsub is not None:
            self._hold_unsub()
            self._hold_unsub = None

    @callback
    def _async_hold_timer(self, _now: datetime) -> None:
        self._hold_unsub = None
        if not self._started:
            return
        if released := self._expire_holds(dt_util.now()):
            self._track(self._async_send_released(released))
        self._notify()

    def _expire_holds(self, now: datetime) -> list[str]:
        """End the holds whose clock has run out. Returns the lights they released (the
        whole group's members for a group hold). Sends nothing."""
        released: list[str] = []
        for key in hold_engine.due_keys(self.hold_release_at, now):
            self.hold_release_at.pop(key, None)
            if key == GROUP_CLOCK:
                if self.held_group:
                    self.held_group = False
                    self.hold_cause = None
                    released.extend(self.group.lights)
            elif key in self.held_lights:
                self._release_light(key)
                released.append(key)
        self._sync_hold_timer()
        return released

    async def _async_send_released(self, released: list[str]) -> None:
        """Released lights rejoin the Timeline with the fixed crossfade. Nothing is sent when
        the Timeline cannot drive the group now (paused, previewing, off): the hold has
        simply ended and the Timeline takes control when it can again."""
        now = dt_util.now()
        if not self._driving() or self._evaluate(now) is None:
            return
        for eid in released:
            self._forget_light(eid)
        await self._async_apply_now(now, SELECT_TRANSITION_S, released)
        self._notify()

    @callback
    def _async_member_changed(self, event: Event[EventStateChangedData]) -> None:
        eid = event.data["entity_id"]
        new: State | None = event.data["new_state"]
        old: State | None = event.data["old_state"]
        if eid not in self.group.lights or not self._started:
            return
        if new is None or new.state in _NOT_THERE:
            # Unavailable (e.g. switched off at the wall) is not a Manual Change.
            self._forget_light(eid)
            return
        if old is None or old.state in _NOT_THERE:
            self._async_light_returned(eid)
            return
        if self.is_own_context(event.context) or self.previewing:
            return
        # Switched on from outside: as if the Group Light was switched on (#42). Not while
        # our own command to the light is in flight: a late report (e.g. right after our
        # turn_off) must never switch the group back on.
        switched_on = old.state == STATE_OFF and new.state == STATE_ON and not self._in_flight(eid)
        if switched_on and not self.paused and self._async_member_switched_on(new, event.context):
            return
        # Switched off from outside and now every member is off: as if the Group Light
        # was switched off, not a Manual Change. Same in-flight guard as above.
        switched_off = old.state == STATE_ON and new.state == STATE_OFF and not self._in_flight(eid)
        if switched_off and self.is_on and self._async_all_switched_off(new, event.context):
            return
        # Activity on a held light that is not ours restarts its release clock (#62). It is
        # not a Manual Change: no record, no log line, no new hold.
        if self.held_group:
            self._restart_clock(GROUP_CLOCK)
        if eid in self.held_lights:
            self._restart_clock(eid)
        if not self.is_on or self.paused or self.held_group or eid in self.held_lights:
            return  # the Timeline is not driving this light right now
        last = self._last_sent.get(eid)
        if last is None:
            return
        if not self._deviates(eid, last, self._observed(new)):
            return
        # Bulbs (notably Hue) report intermediate and late states: only a deviation that
        # is still there CONFIRM_S later is a Manual Change (ADR 0002). A newer
        # deviating report restarts the wait and becomes the one recorded.
        self._cancel_pending(eid)
        cancel = async_call_later(self.hass, CONFIRM_S, callback(lambda _now: self._async_confirm(eid)))
        self._pending[eid] = (cancel, event, last)

    @callback
    def _async_member_switched_on(self, new: State, context: Context) -> bool:
        """A member light was switched on from outside the Group Light (its app, a Hue
        group, a switch paired to it, an automation targeting the bulb) (#42). Like
        switching the Group Light on, it puts the lights at their Timeline values at
        once. True when handled; False leaves it to Manual Change detection."""
        eid = new.entity_id
        now = dt_util.now()
        if not self.is_on:
            # The whole group switches on, as if by the Group Light. is_on flips before
            # returning, so the other members of a Hue group switching on together find
            # the group on and their take-control command in flight: one take-control.
            self.is_on = True
            self.dimmer = DimmerState()
            self._release_holds()
            self._evaluate(now)
            self._track(self._async_take_control(now, None))
            self._track(self._async_log_switched(new, context, "on"))
            self._notify()
            return True
        self._evaluate(now)
        result = self._targets(now)
        target = result[0].lights.get(eid) if result is not None else None
        if target is None or not target.on:
            return False  # off on the Timeline: a Manual Change (Hold Policy), or stays held
        if self.held_group or eid in self.held_lights:
            # Switching a light on means "light now": it ends the Manual Hold (the group's,
            # or under Hold Light that light's) and the Timeline takes over again.
            self._track(self.async_release_hold(None if self.held_group else eid))
            self._track(self._async_log_switched(new, context, "on"))
            return True
        _LOGGER.debug("%s: %s switched on, sending its target", self.group.id, eid)
        self._forget_light(eid)
        self._track(self._async_apply_now(now, None, [eid]))
        return True

    @callback
    def _async_all_switched_off(self, new: State, context: Context) -> bool:
        """A member light was switched off from outside and no member is on any more
        (e.g. a Hue group or the app switched the room off): the Light Group is off, as
        if by its Group Light. No Manual Change and no hold; reports from the members
        switched off just before, still awaiting confirmation, are dropped. True when
        handled."""
        if any(self._light_state(eid) == STATE_ON for eid in self.group.lights):
            return False
        self._end_override("the Light Group was switched off from outside")
        self.is_on = False
        self._release_holds()
        self._cancel_stagger()
        self._forget_lights()  # also cancels pending confirmations
        self._track(self._async_log_switched(new, context, "off"))
        self._notify()
        return True

    async def _async_log_switched(self, new: State, context: Context, on_off: str) -> None:
        source = self._runtime.origins.resolve(context)
        who = manual_change.describe_source(source, await self._async_source_name(source))
        _LOGGER.info(
            "Keyframe Lights: %s switched %s: %s switched %s %s",
            self.group.name,
            on_off,
            new.name,
            on_off,
            who,
        )

    async def _async_source_name(self, source: manual_change.Source) -> str | None:
        if source.source == manual_change.SOURCE_USER:
            return await manual_change.async_user_name(self.hass, source.user_id)
        return source.source_name

    def _deviates(self, eid: str, last: LightSetting, observed: LightSetting) -> bool:
        if self._in_flight(eid):
            # Still transitioning: intermediate brightness and colour reports are
            # expected; only an on/off that contradicts where it came from and where we
            # sent it counts.
            start = self._flight_from.get(eid, last)
            return bool(observed.on) not in {bool(start.on), bool(last.on)}
        # Lights in rgb mode report rgb as sent, not at full value: compare both at full value.
        if last.color_temp_kelvin is None and last.rgb_color is None:
            # A Light Setting without colour leaves the light's colour alone.
            observed = replace(observed, color_temp_kelvin=None, rgb_color=None)
        return throttle.is_visible_change(
            _as_reported(last), _full_value(observed), colour_tolerance=MANUAL_COLOUR_TOLERANCE
        )

    def _in_flight(self, eid: str) -> bool:
        until = self._in_flight_until.get(eid)
        return until is not None and dt_util.utcnow() < until

    def _cancel_pending(self, eid: str) -> None:
        if (pending := self._pending.pop(eid, None)) is not None:
            pending[0]()

    @callback
    def _async_confirm(self, eid: str) -> None:
        """CONFIRM_S after a deviating report: a Manual Change only when the Timeline is
        still driving the light, nothing new was sent, and its current state still
        deviates from what we sent."""
        pending = self._pending.pop(eid, None)
        if pending is None or not self._started:
            return
        _cancel, event, last = pending
        if self.previewing or not self.is_on or self.paused or self.held_group or eid in self.held_lights:
            return
        if self._last_sent.get(eid) is not last:
            return  # we sent something new since
        state = self.hass.states.get(eid)
        if state is None or state.state in _NOT_THERE:
            return
        observed = self._observed(state)
        if not self._deviates(eid, last, observed):
            return
        in_flight = self._in_flight(eid)
        self._async_manual_change(eid)
        self._track(
            self._async_record_manual_change(
                event.data["new_state"], event.context, last, observed, in_flight
            )
        )

    @callback
    def _async_manual_change(self, eid: str) -> None:
        policy = self.group.hold_policy
        _LOGGER.debug("%s: Manual Change on %s (%s)", self.group.id, eid, policy)
        self._end_override("a Manual Change on a member light")  # the Hold Policy reacts as usual
        if policy == HoldPolicy.ENFORCE:
            now = dt_util.now()
            self._evaluate(now)
            self._track(self._async_apply_now(now, None, [eid]))
        elif policy == HoldPolicy.HOLD_LIGHT:
            self.held_lights.add(eid)
            self._start_clock(eid)
            self._sync_hold_timer()
        else:
            self.held_group = True
            self._start_clock(GROUP_CLOCK)
            self._sync_hold_timer()
        self._notify()

    async def _async_record_manual_change(
        self, new: State, context: Context, last: LightSetting, observed: LightSetting, in_flight: bool
    ) -> None:
        """Record (and log) a Manual Change; it becomes the hold cause when it put the
        group or the light on Manual Hold. Runs eagerly: done before the caller returns
        unless the user lookup has to wait."""
        source = self._runtime.origins.resolve(context)
        source_name = await self._async_source_name(source)
        eid = new.entity_id
        record = manual_change.manual_change_record(
            entity_id=eid,
            light_name=new.name,
            at=new.last_updated,
            policy=str(self.group.hold_policy),
            source=source,
            source_name=source_name,
            context_id=context.id,
            expected=_as_reported(last),
            observed=observed,
            in_flight=in_flight,
        )
        _LOGGER.info("Keyframe Lights: Manual Change on %s: %s", self.group.name, record["summary"])
        self.manual_changes = [record, *self.manual_changes][: manual_change.MAX_MANUAL_CHANGES]
        if self.group.hold_policy == HoldPolicy.HOLD_GROUP:
            if self.held_group and self.hold_cause is None:
                self.hold_cause = record
        elif self.group.hold_policy == HoldPolicy.HOLD_LIGHT and eid in self.held_lights:
            self.held_light_causes.setdefault(eid, record)
        self._notify()

    @callback
    def _async_light_returned(self, eid: str) -> None:
        """A light came back from unavailable: it rejoins the Timeline without Manual Hold."""
        if (setting := self._deferred_restore.pop(eid, None)) is not None:
            # Held when a Scene Override ended while it was unavailable: its saved state is
            # sent now, and it stays on Manual Hold. Not sent if the group went off meanwhile.
            self._forget_light(eid)
            if self._driving():
                self._track(
                    self._async_send_now(
                        [self._command(eid, setting, IMMEDIATE_TRANSITION_S)], IMMEDIATE_TRANSITION_S
                    )
                )
            self._notify()
            return
        self._forget_light(eid)
        self._release_light(eid)
        if self.is_on and not self.paused and not self.held_group and not self.previewing:
            now = dt_util.now()
            if self._evaluate(now) is not None:
                self._track(self._async_apply_now(now, None, [eid]))
        self._notify()
