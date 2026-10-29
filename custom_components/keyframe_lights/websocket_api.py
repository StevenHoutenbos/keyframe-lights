"""WebSocket commands for the sidebar panel. See docs/plan.md for the contract."""

from __future__ import annotations

import logging
from dataclasses import asdict
from datetime import date, datetime, time, timedelta
from typing import TYPE_CHECKING, Any
from zoneinfo import ZoneInfo

import voluptuous as vol
from homeassistant.components import websocket_api
from homeassistant.const import STATE_OFF, STATE_ON
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers import entity_registry as er

from .const import DOMAIN
from .engine import color, evaluate, scene, solar, timeline
from .engine.model import Capabilities, KeyframeKind, LightGroup, Location, Scene, Segment
from .schema import group_problem, scene_problem

if TYPE_CHECKING:
    from .runtime import KeyframeLightsRuntime

_LOGGER = logging.getLogger(__name__)

ERR_NOT_LOADED = "not_loaded"
ERR_EVALUATION_FAILED = "evaluation_failed"

MINUTES_PER_DAY = 24 * 60
DEFAULT_STEP_MINUTES = 5
DEFAULT_PREVIEW_START_MINUTE = 240  # 04:00
DEFAULT_PREVIEW_DURATION_S = 60.0

# Exceptions LightGroup.from_dict raises on a malformed payload.
_PARSE_ERRORS = (KeyError, ValueError, TypeError, AttributeError)


@callback
def async_register_commands(hass: HomeAssistant) -> None:
    """Register every panel command. Safe to call more than once."""
    for command in (
        ws_config,
        ws_lights,
        ws_validate,
        ws_group_save,
        ws_group_delete,
        ws_evaluate,
        ws_capture,
        ws_status_subscribe,
        ws_hold_release,
        ws_timeline_select,
        ws_preview_play,
        ws_preview_scene,
        ws_preview_stop,
    ):
        websocket_api.async_register_command(hass, command)


# --- helpers ----------------------------------------------------------------


def _get_runtime(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> KeyframeLightsRuntime | None:
    runtime = hass.data.get(DOMAIN)
    if runtime is None:
        connection.send_error(msg["id"], ERR_NOT_LOADED, "Keyframe Lights is not loaded")
    return runtime


def _parse_group(connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> LightGroup | None:
    if (problem := group_problem(msg["group"])) is not None:
        connection.send_error(msg["id"], websocket_api.ERR_INVALID_FORMAT, f"Invalid Light Group: {problem}")
        return None
    try:
        return LightGroup.from_dict(msg["group"])
    except _PARSE_ERRORS as err:
        connection.send_error(msg["id"], websocket_api.ERR_INVALID_FORMAT, f"Invalid Light Group: {err!r}")
        return None


def _hhmm(minutes: float) -> str:
    """Minutes after local midnight -> "HH:MM" (rounded, wrapped into one day)."""
    total = round(minutes) % MINUTES_PER_DAY
    return f"{total // 60:02d}:{total % 60:02d}"


def _location_dict(location: Location) -> dict[str, Any]:
    return asdict(location)


# --- config / lights --------------------------------------------------------


@websocket_api.websocket_command({vol.Required("type"): "keyframe_lights/config"})
@websocket_api.require_admin
@callback
def ws_config(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    if (runtime := _get_runtime(hass, connection, msg)) is None:
        return
    connection.send_result(
        msg["id"], {"config": runtime.config.to_dict(), "location": _location_dict(runtime.location)}
    )


@websocket_api.websocket_command({vol.Required("type"): "keyframe_lights/lights"})
@websocket_api.require_admin
@callback
def ws_lights(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Every light.* entity except our own Group Lights."""
    if (runtime := _get_runtime(hass, connection, msg)) is None:
        return
    registry = er.async_get(hass)
    membership = {
        entity_id: group.id for group in runtime.config.groups.values() for entity_id in group.lights
    }
    lights = []
    for state in sorted(hass.states.async_all("light"), key=lambda s: s.entity_id):
        entry = registry.async_get(state.entity_id)
        if entry is not None and entry.platform == DOMAIN:
            continue
        lights.append(
            {
                "entity_id": state.entity_id,
                "name": state.name,
                "capabilities": runtime.capabilities(state.entity_id).to_dict(),
                "group_id": membership.get(state.entity_id),
                "state": state.state if state.state in (STATE_ON, STATE_OFF) else "unavailable",
            }
        )
    connection.send_result(msg["id"], {"lights": lights})


# --- groups -----------------------------------------------------------------


@websocket_api.websocket_command(
    {vol.Required("type"): "keyframe_lights/validate", vol.Required("group"): dict}
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_validate(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    if (runtime := _get_runtime(hass, connection, msg)) is None:
        return
    if (group := _parse_group(connection, msg)) is None:
        return
    # Yearly Span validation computes a year of Sun Events per Solar Keyframe.
    issues = await hass.async_add_executor_job(runtime.validate_group, group)
    connection.send_result(msg["id"], {"issues": [issue.to_dict() for issue in issues]})


@websocket_api.websocket_command(
    {vol.Required("type"): "keyframe_lights/group/save", vol.Required("group"): dict}
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_group_save(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    if (runtime := _get_runtime(hass, connection, msg)) is None:
        return
    if (group := _parse_group(connection, msg)) is None:
        return
    issues = await runtime.async_save_group(group)
    saved = not any(issue.severity == "error" for issue in issues)
    connection.send_result(msg["id"], {"saved": saved, "issues": [issue.to_dict() for issue in issues]})


@websocket_api.websocket_command(
    {vol.Required("type"): "keyframe_lights/group/delete", vol.Required("group_id"): str}
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_group_delete(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    if (runtime := _get_runtime(hass, connection, msg)) is None:
        return
    if msg["group_id"] not in runtime.config.groups:
        connection.send_error(
            msg["id"], websocket_api.ERR_NOT_FOUND, f"Unknown Light Group {msg['group_id']}"
        )
        return
    await runtime.async_delete_group(msg["group_id"])
    connection.send_result(msg["id"], {})


# --- evaluate ---------------------------------------------------------------


def _local_moment(day: date, minute: int, tz: ZoneInfo) -> datetime:
    """Wall-clock `minute` after local midnight of `day`."""
    return datetime.combine(day, time(0), tzinfo=tz) + timedelta(minutes=minute)


def _evaluate_day(
    group: LightGroup,
    timeline_id: str,
    day: date,
    step_minutes: int,
    location: Location,
    capabilities: dict[str, Capabilities],
) -> dict[str, Any]:
    """Blocking: keyframe times + Yearly Spans and colour samples for one local day."""
    tl = group.timelines[timeline_id]
    tz = ZoneInfo(location.time_zone)

    keyframes = []
    for resolved in timeline.resolve_keyframes(tl, day, location):
        kf = resolved.keyframe
        if kf.kind is KeyframeKind.SOLAR and kf.sun is not None:
            earliest, latest = solar.yearly_span(kf.sun, location, day.year)
            span = {"earliest": _hhmm(earliest), "latest": _hhmm(latest)}
        else:
            clock = kf.clock_time.strftime("%H:%M") if kf.clock_time else None
            span = {"earliest": clock, "latest": clock}
        keyframes.append(
            {
                "keyframe_id": kf.id,
                "at": resolved.at.astimezone(tz).strftime("%H:%M"),
                "pinned": resolved.pinned,
                "span": span,
            }
        )

    samples = []
    segment: Segment | None = None
    for minute in range(0, MINUTES_PER_DAY, step_minutes):
        now = _local_moment(day, minute, tz)
        # Segments are contiguous: only look up a new one once `now` leaves the current one.
        if segment is None or not (segment.previous.at <= now < segment.next.at):
            segment = timeline.segment_at(group, now, location, override_id=timeline_id)
        lights: dict[str, Any] = {}
        if segment is not None:
            frame = evaluate.frame_for_segment(group, segment, now, capabilities)
            for entity_id, setting in frame.lights.items():
                lights[entity_id] = setting.to_dict() | {"display_rgb": list(color.display_rgb(setting))}
        samples.append({"minute": minute, "lights": lights})

    return {"keyframes": keyframes, "samples": samples}


@websocket_api.websocket_command(
    {
        vol.Required("type"): "keyframe_lights/evaluate",
        vol.Required("group"): dict,
        vol.Required("timeline_id"): str,
        vol.Required("date"): cv.date,
        vol.Optional("step_minutes", default=DEFAULT_STEP_MINUTES): vol.All(
            vol.Coerce(int), vol.Range(min=1, max=MINUTES_PER_DAY)
        ),
    }
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_evaluate(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    """Preview a draft Light Group's Timeline over one local day."""
    if (runtime := _get_runtime(hass, connection, msg)) is None:
        return
    if (group := _parse_group(connection, msg)) is None:
        return
    if msg["timeline_id"] not in group.timelines:
        connection.send_error(
            msg["id"], websocket_api.ERR_NOT_FOUND, f"Unknown Timeline {msg['timeline_id']}"
        )
        return
    capabilities = {entity_id: runtime.capabilities(entity_id) for entity_id in group.lights}
    try:
        result = await hass.async_add_executor_job(
            _evaluate_day,
            group,
            msg["timeline_id"],
            msg["date"],
            msg["step_minutes"],
            runtime.location,
            capabilities,
        )
    except _PARSE_ERRORS as err:
        # Drafts can be half-edited; validate reports what is wrong with them.
        _LOGGER.debug("Evaluating draft Light Group %s failed", group.id, exc_info=True)
        connection.send_error(msg["id"], ERR_EVALUATION_FAILED, f"Cannot evaluate this Timeline: {err!r}")
        return
    connection.send_result(msg["id"], result)


# --- capture ----------------------------------------------------------------


@websocket_api.websocket_command(
    {vol.Required("type"): "keyframe_lights/capture", vol.Required("entity_ids"): [str]}
)
@websocket_api.require_admin
@callback
def ws_capture(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Light Settings from the lights' current states. Unknown entities are left out."""
    lights = {}
    for entity_id in msg["entity_ids"]:
        if (state := hass.states.get(entity_id)) is None:
            continue
        lights[entity_id] = scene.capture_light_setting(state.state, dict(state.attributes)).to_dict()
    connection.send_result(msg["id"], {"lights": lights})


# --- status -----------------------------------------------------------------


@websocket_api.websocket_command({vol.Required("type"): "keyframe_lights/status/subscribe"})
@websocket_api.require_admin
@callback
def ws_status_subscribe(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    if (runtime := _get_runtime(hass, connection, msg)) is None:
        return

    @callback
    def forward_status() -> None:
        connection.send_message(websocket_api.event_message(msg["id"], {"status": runtime.status()}))

    connection.subscriptions[msg["id"]] = runtime.async_subscribe_status(forward_status)
    connection.send_result(msg["id"])
    forward_status()


@websocket_api.websocket_command(
    {
        vol.Required("type"): "keyframe_lights/hold/release",
        vol.Required("group_id"): str,
        vol.Optional("entity_id"): str,
    }
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_hold_release(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    """End the group's Manual Hold (or only entity_id's); the Timeline takes control."""
    if (runtime := _get_runtime(hass, connection, msg)) is None:
        return
    group = runtime.config.groups.get(msg["group_id"])
    if group is None:
        connection.send_error(
            msg["id"], websocket_api.ERR_NOT_FOUND, f"Unknown Light Group {msg['group_id']}"
        )
        return
    entity_id = msg.get("entity_id")
    if entity_id is not None and entity_id not in group.lights:
        connection.send_error(
            msg["id"], websocket_api.ERR_NOT_FOUND, f"{entity_id} is not in Light Group {group.id}"
        )
        return
    await runtime.async_release_hold(group.id, entity_id)
    connection.send_result(msg["id"], {})


@websocket_api.websocket_command(
    {
        vol.Required("type"): "keyframe_lights/timeline/select",
        vol.Required("group_id"): str,
        vol.Required("timeline_id"): vol.Any(str, None),
        vol.Optional("turn_on", default=False): bool,
    }
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_timeline_select(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    """Select a Timeline as the Active Timeline until cleared (timeline_id null = Automatic)."""
    if (runtime := _get_runtime(hass, connection, msg)) is None:
        return
    group = runtime.config.groups.get(msg["group_id"])
    if group is None:
        connection.send_error(
            msg["id"], websocket_api.ERR_NOT_FOUND, f"Unknown Light Group {msg['group_id']}"
        )
        return
    timeline_id = msg["timeline_id"]
    if timeline_id is not None and timeline_id not in group.timelines:
        connection.send_error(
            msg["id"], websocket_api.ERR_NOT_FOUND, f"Light Group {group.id} has no Timeline {timeline_id}"
        )
        return
    await runtime.async_select_timeline(group.id, timeline_id, msg["turn_on"])
    connection.send_result(msg["id"], {})


# --- preview on lights ------------------------------------------------------


def _parse_scene(connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> Scene | None:
    if (problem := scene_problem(msg["scene"])) is not None:
        connection.send_error(msg["id"], websocket_api.ERR_INVALID_FORMAT, f"Invalid Scene: {problem}")
        return None
    try:
        return Scene.from_dict(msg["scene"])
    except _PARSE_ERRORS as err:
        connection.send_error(msg["id"], websocket_api.ERR_INVALID_FORMAT, f"Invalid Scene: {err!r}")
        return None


@websocket_api.websocket_command(
    {
        vol.Required("type"): "keyframe_lights/preview/play",
        vol.Required("group"): dict,
        vol.Required("timeline_id"): str,
        vol.Required("date"): cv.date,
        vol.Optional("start_minute", default=DEFAULT_PREVIEW_START_MINUTE): vol.All(
            vol.Coerce(int), vol.Range(min=0, max=MINUTES_PER_DAY - 1)
        ),
        vol.Optional("duration_s", default=DEFAULT_PREVIEW_DURATION_S): vol.All(
            vol.Coerce(float), vol.Range(min=1, max=MINUTES_PER_DAY * 60)
        ),
    }
)
@websocket_api.require_admin
@callback
def ws_preview_play(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    """Subscription: play a draft Light Group's Timeline on its real lights, 24 h of
    wall-clock time from start_minute compressed into duration_s."""
    if (runtime := _get_runtime(hass, connection, msg)) is None:
        return
    if (group := _parse_group(connection, msg)) is None:
        return
    if msg["timeline_id"] not in group.timelines:
        connection.send_error(
            msg["id"], websocket_api.ERR_NOT_FOUND, f"Unknown Timeline {msg['timeline_id']}"
        )
        return
    msg_id = msg["id"]
    subscribed = True

    @callback
    def forward(event: dict[str, Any]) -> None:
        if subscribed:
            connection.send_message(websocket_api.event_message(msg_id, event))

    try:
        token = runtime.preview.async_play(
            group,
            msg["timeline_id"],
            msg["date"],
            msg["start_minute"],
            msg["duration_s"],
            forward,
            owner=connection,
        )
    except _PARSE_ERRORS as err:
        _LOGGER.debug("Previewing draft Light Group %s failed", group.id, exc_info=True)
        connection.send_error(msg_id, ERR_EVALUATION_FAILED, f"Cannot preview this Timeline: {err!r}")
        return

    @callback
    def unsubscribe() -> None:
        nonlocal subscribed
        subscribed = False
        hass.async_create_task(runtime.preview.async_stop(group.id, token=token))

    connection.subscriptions[msg_id] = unsubscribe
    connection.send_result(msg_id)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "keyframe_lights/preview/scene",
        vol.Required("group"): dict,
        vol.Required("scene"): dict,
    }
)
@websocket_api.require_admin
@callback
def ws_preview_scene(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    """Show a (draft) Scene on the group's lights; repeat to update. Ends after
    2 minutes without a call, on preview/stop, or when this connection closes."""
    if (runtime := _get_runtime(hass, connection, msg)) is None:
        return
    if (group := _parse_group(connection, msg)) is None:
        return
    if (draft_scene := _parse_scene(connection, msg)) is None:
        return
    runtime.preview.async_show_scene(group, draft_scene, owner=connection)
    group_id = group.id

    @callback
    def connection_closed() -> None:
        hass.async_create_task(runtime.preview.async_stop(group_id, owner=connection))

    # Not a subscription: HA calls every entry when the connection closes, which
    # ends this connection's Scene Preview.
    connection.subscriptions[(DOMAIN, "preview/scene", group_id)] = connection_closed
    connection.send_result(msg["id"], {})


@websocket_api.websocket_command(
    {vol.Required("type"): "keyframe_lights/preview/stop", vol.Required("group_id"): str}
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_preview_stop(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    """End the group's Preview (no-op when none is running)."""
    if (runtime := _get_runtime(hass, connection, msg)) is None:
        return
    await runtime.preview.async_stop(msg["group_id"])
    connection.send_result(msg["id"], {})
