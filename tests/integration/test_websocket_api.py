"""WebSocket commands, tested in isolation: a fake runtime and fake engine functions."""

from __future__ import annotations

from collections.abc import Callable
from dataclasses import replace
from datetime import datetime, time, timedelta
from typing import Any
from zoneinfo import ZoneInfo

import pytest
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import entity_registry as er

from custom_components.keyframe_lights import websocket_api as ws
from custom_components.keyframe_lights.const import DOMAIN
from custom_components.keyframe_lights.engine import color, evaluate, scene, solar, timeline
from custom_components.keyframe_lights.engine.model import (
    Capabilities,
    Config,
    Frame,
    Keyframe,
    KeyframeKind,
    LightGroup,
    LightSetting,
    Location,
    ResolvedKeyframe,
    Scene,
    Segment,
    SunEventKind,
    SunSpec,
    Timeline,
    ValidationIssue,
)

TZ = "Europe/Amsterdam"
LOCATION = Location(latitude=52.37, longitude=4.89, elevation_m=0.0, time_zone=TZ)

MORNING = Keyframe(id="kf_morning", scene_id="day", kind=KeyframeKind.CLOCK, clock_time=time(7, 30))
EVENING = Keyframe(
    id="kf_evening", scene_id="night", kind=KeyframeKind.SOLAR, sun=SunSpec(event=SunEventKind.SUNSET)
)
GROUP = LightGroup(
    id="living",
    name="Living room",
    lights=("light.lamp", "light.spot"),
    scenes={"day": Scene(id="day", name="Day"), "night": Scene(id="night", name="Night")},
    timelines={
        "weekday": Timeline(
            id="weekday", name="Weekdays", weekdays=frozenset(range(7)), keyframes=(MORNING, EVENING)
        )
    },
)


class FakeRuntime:
    """Implements the public surface of runtime.KeyframeLightsRuntime."""

    def __init__(self) -> None:
        self.config_value = Config(groups={GROUP.id: GROUP})
        self.issues: list[ValidationIssue] = []
        self.saved: list[LightGroup] = []
        self.deleted: list[str] = []
        self.released: list[tuple[str, str | None]] = []
        self.validated: list[LightGroup] = []
        self.listeners: list[Callable[[], None]] = []
        self.status_value: dict[str, dict[str, Any]] = {"living": {"is_on": True, "paused": False}}

    @property
    def config(self) -> Config:
        return self.config_value

    @property
    def location(self) -> Location:
        return LOCATION

    def capabilities(self, entity_id: str) -> Capabilities:
        if entity_id == "light.spot":
            return Capabilities(color_temp=True, min_kelvin=2200, max_kelvin=6500)
        return Capabilities()

    def validate_group(self, group: LightGroup) -> list[ValidationIssue]:
        self.validated.append(group)
        return self.issues

    async def async_save_group(self, group: LightGroup) -> list[ValidationIssue]:
        if not any(i.severity == "error" for i in self.issues):
            self.saved.append(group)
        return self.issues

    async def async_delete_group(self, group_id: str) -> None:
        self.deleted.append(group_id)

    async def async_release_hold(self, group_id: str, entity_id: str | None = None) -> None:
        self.released.append((group_id, entity_id))

    def status(self) -> dict[str, dict[str, Any]]:
        return self.status_value

    def async_subscribe_status(self, listener: Callable[[], None]) -> Callable[[], None]:
        self.listeners.append(listener)

        @callback
        def unsubscribe() -> None:
            self.listeners.remove(listener)

        return unsubscribe


@pytest.fixture
def runtime(hass: HomeAssistant) -> FakeRuntime:
    fake = FakeRuntime()
    hass.data[DOMAIN] = fake
    ws.async_register_commands(hass)
    return fake


@pytest.fixture
async def client(hass: HomeAssistant, hass_ws_client, runtime: FakeRuntime):
    return await hass_ws_client(hass)


async def _call(client, msg_type: str, **payload: Any) -> dict[str, Any]:
    await client.send_json_auto_id({"type": msg_type, **payload})
    return await client.receive_json()


# --- config / lights --------------------------------------------------------


async def test_config(client) -> None:
    msg = await _call(client, "keyframe_lights/config")
    assert msg["success"]
    assert msg["result"] == {
        "config": Config(groups={GROUP.id: GROUP}).to_dict(),
        "location": {"latitude": 52.37, "longitude": 4.89, "elevation_m": 0.0, "time_zone": TZ},
    }


async def test_lights_excludes_group_lights(hass: HomeAssistant, client) -> None:
    registry = er.async_get(hass)
    registry.async_get_or_create("light", DOMAIN, "living", suggested_object_id="living_room")
    hass.states.async_set("light.living_room", "on", {"friendly_name": "Living room"})
    hass.states.async_set("light.lamp", "on", {"friendly_name": "Lamp"})
    hass.states.async_set("light.spot", "unavailable")
    hass.states.async_set("light.hall", "off", {"friendly_name": "Hall"})
    hass.states.async_set("light.attic", "unknown")
    hass.states.async_set("switch.fan", "on")

    msg = await _call(client, "keyframe_lights/lights")
    assert msg["success"]
    lights = msg["result"]["lights"]
    assert [light["entity_id"] for light in lights] == [
        "light.attic",
        "light.hall",
        "light.lamp",
        "light.spot",
    ]
    by_id = {light["entity_id"]: light for light in lights}
    assert by_id["light.lamp"] == {
        "entity_id": "light.lamp",
        "name": "Lamp",
        "capabilities": Capabilities().to_dict(),
        "group_id": "living",
        "state": "on",
    }
    assert by_id["light.spot"]["capabilities"]["color_temp"] is True
    assert by_id["light.spot"]["state"] == "unavailable"
    assert by_id["light.hall"]["group_id"] is None
    assert by_id["light.hall"]["state"] == "off"
    assert by_id["light.attic"]["state"] == "unavailable"


# --- validate / save / delete -----------------------------------------------


async def test_validate(client, runtime: FakeRuntime) -> None:
    issue = ValidationIssue(
        code="overlap", message="Spans overlap", group_id="living", keyframe_ids=("a", "b")
    )
    runtime.issues = [issue]
    msg = await _call(client, "keyframe_lights/validate", group=GROUP.to_dict())
    assert msg["success"]
    assert msg["result"] == {"issues": [issue.to_dict()]}
    assert runtime.validated == [GROUP]


async def test_validate_rejects_malformed_group(client) -> None:
    msg = await _call(client, "keyframe_lights/validate", group={"name": "no id"})
    assert not msg["success"]
    assert msg["error"]["code"] == "invalid_format"


def _mutated(change: Callable[[dict[str, Any]], None]) -> dict[str, Any]:
    data = GROUP.to_dict()
    change(data)
    return data


MALFORMED = {
    "interval null": lambda g: g.update(update_interval_s=None),
    "interval string": lambda g: g.update(update_interval_s="30"),
    "interval 0": lambda g: g.update(update_interval_s=0),
    "lights string": lambda g: g.update(lights="light.lamp"),
    "lights not light": lambda g: g.update(lights=["switch.lamp"]),
    "name null": lambda g: g.update(name=None),
    "brightness string": lambda g: g["scenes"]["day"].update(default={"on": True, "brightness": "x"}),
    "brightness 250": lambda g: g["scenes"]["day"].update(default={"brightness": 250}),
    "rgb two values": lambda g: g["scenes"]["day"].update(default={"rgb_color": [1, 2]}),
    "kelvin string": lambda g: g["scenes"]["day"].update(default={"color_temp_kelvin": "warm"}),
    "weekday 9": lambda g: g["timelines"]["weekday"].update(weekdays=[0, 9]),
    "clock 25:00": lambda g: g["timelines"]["weekday"]["keyframes"][0].update(clock_time="25:00"),
    "fade negative": lambda g: g["timelines"]["weekday"]["keyframes"][0]["transition"].update(
        fade_minutes=-5
    ),
    "fade string": lambda g: g["timelines"]["weekday"]["keyframes"][0]["transition"].update(fade_minutes="x"),
    "unknown easing": lambda g: g["timelines"]["weekday"]["keyframes"][0]["transition"]["easing"].update(
        preset="bouncy"
    ),
    "bezier three": lambda g: g["timelines"]["weekday"]["keyframes"][0]["transition"]["easing"].update(
        bezier=[0, 0, 1]
    ),
    "compression null": lambda g: g["timelines"]["weekday"]["keyframes"][1]["sun"].update(compression=None),
    "elevation string": lambda g: g["timelines"]["weekday"]["keyframes"][1]["sun"].update(elevation="x"),
    "unknown sun event": lambda g: g["timelines"]["weekday"]["keyframes"][1]["sun"].update(event="moonrise"),
    "key/id mismatch": lambda g: g["scenes"].update(other=g["scenes"]["day"]),
    "dimmer response point": lambda g: g.update(dimmer_responses={"light.lamp": [[0.5]]}),
}


@pytest.mark.parametrize("change", MALFORMED.values(), ids=MALFORMED.keys())
@pytest.mark.parametrize("command", ["validate", "group/save"])
async def test_malformed_groups_are_rejected_not_stored(
    client, runtime: FakeRuntime, command, change
) -> None:
    """Regression: these parsed fine and were stored, then failed on every update (or
    at the next start, e.g. a null update interval)."""
    msg = await _call(client, f"keyframe_lights/{command}", group=_mutated(change))
    assert not msg["success"]
    assert msg["error"]["code"] == "invalid_format"
    assert runtime.saved == runtime.validated == []


async def test_every_model_field_passes_the_schema(client, runtime: FakeRuntime) -> None:
    """A group using every field the panel can send is accepted unchanged."""
    from custom_components.keyframe_lights.engine.model import (
        ClampWindow,
        Direction,
        EasingCurve,
        LightOptions,
        Transition,
        TransitionKind,
    )

    sun = SunSpec(
        event=SunEventKind.ELEVATION,
        elevation=-4.5,
        direction=Direction.SETTING,
        offset_minutes=-15,
        compression=40.0,
        clamp=ClampWindow(earliest=time(17, 0), latest=None),
    )
    evening = replace(
        EVENING,
        sun=sun,
        transition=Transition(
            kind=TransitionKind.FADE, fade_minutes=12.5, easing=EasingCurve(bezier=(0.2, 0, 0.4, 1))
        ),
        auto_on=True,
        reset_dimmer=True,
    )
    group = replace(
        GROUP,
        scenes={
            "day": Scene(
                id="day", name="Day", default=LightSetting(on=True, brightness=55.5, color_temp_kelvin=3000)
            ),
            "night": Scene(
                id="night",
                name="Night",
                lights={"light.lamp": LightSetting(on=False, rgb_color=(255, 120, 0))},
            ),
        },
        timelines={"weekday": replace(GROUP.timelines["weekday"], keyframes=(MORNING, evening))},
        dimmer_responses={"light.lamp": ((0.0, 1.0), (0.5, 0.2))},
        light_options={"light.lamp": LightOptions(small_steps=True)},
    )
    msg = await _call(client, "keyframe_lights/group/save", group=group.to_dict())
    assert msg["success"], msg
    assert runtime.saved == [group]


async def test_save_without_errors(client, runtime: FakeRuntime) -> None:
    warning = ValidationIssue(code="unsupported_setting", message="No colour", severity="warning")
    runtime.issues = [warning]
    renamed = replace(GROUP, name="Lounge")
    msg = await _call(client, "keyframe_lights/group/save", group=renamed.to_dict())
    assert msg["success"]
    assert msg["result"] == {"saved": True, "issues": [warning.to_dict()]}
    assert runtime.saved == [renamed]


async def test_save_blocked_by_error(client, runtime: FakeRuntime) -> None:
    error = ValidationIssue(code="no_keyframes", message="Empty")
    runtime.issues = [error]
    msg = await _call(client, "keyframe_lights/group/save", group=GROUP.to_dict())
    assert msg["success"]
    assert msg["result"] == {"saved": False, "issues": [error.to_dict()]}
    assert runtime.saved == []


async def test_delete(client, runtime: FakeRuntime) -> None:
    msg = await _call(client, "keyframe_lights/group/delete", group_id="living")
    assert msg["success"]
    assert msg["result"] == {}
    assert runtime.deleted == ["living"]


async def test_delete_unknown_group(client, runtime: FakeRuntime) -> None:
    msg = await _call(client, "keyframe_lights/group/delete", group_id="nope")
    assert msg["error"]["code"] == "not_found"
    assert runtime.deleted == []


# --- hold/release -------------------------------------------------------------


async def test_hold_release(client, runtime: FakeRuntime) -> None:
    msg = await _call(client, "keyframe_lights/hold/release", group_id="living")
    assert msg["success"]
    assert msg["result"] == {}
    msg = await _call(client, "keyframe_lights/hold/release", group_id="living", entity_id="light.spot")
    assert msg["success"]
    assert runtime.released == [("living", None), ("living", "light.spot")]


async def test_hold_release_not_found(client, runtime: FakeRuntime) -> None:
    msg = await _call(client, "keyframe_lights/hold/release", group_id="nope")
    assert msg["error"]["code"] == "not_found"
    msg = await _call(client, "keyframe_lights/hold/release", group_id="living", entity_id="light.other")
    assert msg["error"]["code"] == "not_found"
    assert runtime.released == []


# --- evaluate ---------------------------------------------------------------


@pytest.fixture
def fake_engine(monkeypatch: pytest.MonkeyPatch) -> dict[str, list]:
    """Two keyframes a day (07:30 clock, 20:15 solar), brightness = minute of the day."""
    tz = ZoneInfo(TZ)
    calls: dict[str, list] = {"segment_at": [], "yearly_span": []}

    def at(day, hh, mm):
        return datetime.combine(day, time(hh, mm), tzinfo=tz)

    def resolve_keyframes(tl, day, location):
        return [
            ResolvedKeyframe(MORNING, tl.id, at(day, 7, 30)),
            ResolvedKeyframe(EVENING, tl.id, at(day, 20, 15), pinned=True),
        ]

    def yearly_span(spec, location, year):
        calls["yearly_span"].append((spec, year))
        return (16 * 60 + 29.6, 22 * 60 + 5.2)

    def segment_at(group, now, location, override_id=None, override_day=None):
        calls["segment_at"].append((now, override_id, override_day))
        day = now.date()
        morning, evening = (
            ResolvedKeyframe(k, override_id, at(day, *hm))
            for k, hm in ((MORNING, (7, 30)), (EVENING, (20, 15)))
        )
        if now < morning.at:
            return Segment(replace(evening, at=evening.at - timedelta(days=1)), morning)
        if now < evening.at:
            return Segment(morning, evening)
        return Segment(evening, replace(morning, at=morning.at + timedelta(days=1)))

    def frame_for_segment(group, segment, now, capabilities):
        assert set(capabilities) == set(group.lights)
        minute = now.hour * 60 + now.minute
        return Frame(
            at=now,
            segment=segment,
            progress=0.0,
            lights={e: LightSetting(on=True, brightness=float(minute)) for e in group.lights},
        )

    monkeypatch.setattr(timeline, "resolve_keyframes", resolve_keyframes)
    monkeypatch.setattr(timeline, "segment_at", segment_at)
    monkeypatch.setattr(solar, "yearly_span", yearly_span)
    monkeypatch.setattr(evaluate, "frame_for_segment", frame_for_segment)
    monkeypatch.setattr(color, "display_rgb", lambda s: (1, 2, 3))
    return calls


async def test_evaluate(client, fake_engine) -> None:
    msg = await _call(
        client,
        "keyframe_lights/evaluate",
        group=GROUP.to_dict(),
        timeline_id="weekday",
        date="2026-06-21",
        step_minutes=15,
    )
    assert msg["success"], msg
    result = msg["result"]
    assert result["keyframes"] == [
        {
            "keyframe_id": "kf_morning",
            "at": "07:30",
            "pinned": False,
            "span": {"earliest": "07:30", "latest": "07:30"},
        },
        {
            "keyframe_id": "kf_evening",
            "at": "20:15",
            "pinned": True,
            "span": {"earliest": "16:30", "latest": "22:05"},
        },
    ]
    samples = result["samples"]
    assert [s["minute"] for s in samples] == list(range(0, 1440, 15))
    assert samples[4] == {
        "minute": 60,
        "lights": {
            e: {
                "on": True,
                "brightness": 60.0,
                "color_temp_kelvin": None,
                "rgb_color": None,
                "display_rgb": [1, 2, 3],
            }
            for e in ("light.lamp", "light.spot")
        },
    }
    # Every sample is evaluated as that day with the requested Timeline, but segments are reused.
    assert len(fake_engine["segment_at"]) == 3
    assert {(o, d.isoformat()) for _, o, d in fake_engine["segment_at"]} == {("weekday", "2026-06-21")}
    assert fake_engine["yearly_span"] == [(EVENING.sun, 2026)]


async def test_evaluate_default_step(client, fake_engine) -> None:
    msg = await _call(
        client, "keyframe_lights/evaluate", group=GROUP.to_dict(), timeline_id="weekday", date="2026-01-05"
    )
    assert msg["success"]
    assert len(msg["result"]["samples"]) == 1440 // 5


async def test_evaluate_no_keyframes(client, monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(timeline, "resolve_keyframes", lambda tl, day, loc: [])
    monkeypatch.setattr(timeline, "segment_at", lambda *a, **kw: None)
    msg = await _call(
        client,
        "keyframe_lights/evaluate",
        group=GROUP.to_dict(),
        timeline_id="weekday",
        date="2026-01-05",
        step_minutes=60,
    )
    assert msg["success"]
    assert msg["result"] == {
        "keyframes": [],
        "samples": [{"minute": m, "lights": {}} for m in range(0, 1440, 60)],
    }


@pytest.mark.parametrize(
    ("payload", "code"),
    [
        ({"timeline_id": "missing", "date": "2026-01-05"}, "not_found"),
        ({"timeline_id": "weekday", "date": "05-01-2026"}, "invalid_format"),
        ({"timeline_id": "weekday", "date": "2026-01-05", "step_minutes": 0}, "invalid_format"),
    ],
)
async def test_evaluate_bad_request(client, fake_engine, payload, code) -> None:
    msg = await _call(client, "keyframe_lights/evaluate", group=GROUP.to_dict(), **payload)
    assert msg["error"]["code"] == code


async def test_evaluate_broken_draft(client, monkeypatch: pytest.MonkeyPatch) -> None:
    def broken(tl, day, loc):
        raise ValueError("solar keyframe without sun")

    monkeypatch.setattr(timeline, "resolve_keyframes", broken)
    msg = await _call(
        client, "keyframe_lights/evaluate", group=GROUP.to_dict(), timeline_id="weekday", date="2026-01-05"
    )
    assert msg["error"]["code"] == "evaluation_failed"


# --- capture ----------------------------------------------------------------


async def test_capture(hass: HomeAssistant, client, monkeypatch: pytest.MonkeyPatch) -> None:
    seen = []

    def capture(state, attributes):
        seen.append((state, attributes))
        return LightSetting(on=state == "on", brightness=attributes.get("brightness"))

    monkeypatch.setattr(scene, "capture_light_setting", capture)
    hass.states.async_set("light.lamp", "on", {"brightness": 128})
    hass.states.async_set("light.spot", "off")
    msg = await _call(
        client, "keyframe_lights/capture", entity_ids=["light.lamp", "light.spot", "light.gone"]
    )
    assert msg["success"]
    assert msg["result"] == {
        "lights": {
            "light.lamp": LightSetting(on=True, brightness=128).to_dict(),
            "light.spot": LightSetting(on=False).to_dict(),
        }
    }
    assert seen[0] == ("on", {"brightness": 128})


# --- status -----------------------------------------------------------------


async def test_status_subscribe(hass: HomeAssistant, client, runtime: FakeRuntime) -> None:
    await client.send_json_auto_id({"type": "keyframe_lights/status/subscribe"})
    msg = await client.receive_json()
    assert msg["success"]
    sub_id = msg["id"]

    msg = await client.receive_json()
    assert msg == {
        "id": sub_id,
        "type": "event",
        "event": {"status": {"living": {"is_on": True, "paused": False}}},
    }

    runtime.status_value = {"living": {"is_on": False, "paused": True}}
    for listener in list(runtime.listeners):
        listener()
    msg = await client.receive_json()
    assert msg["event"] == {"status": {"living": {"is_on": False, "paused": True}}}

    await client.send_json_auto_id({"type": "unsubscribe_events", "subscription": sub_id})
    assert (await client.receive_json())["success"]
    assert runtime.listeners == []


async def test_status_unsubscribed_on_close(hass: HomeAssistant, client, runtime: FakeRuntime) -> None:
    await client.send_json_auto_id({"type": "keyframe_lights/status/subscribe"})
    await client.receive_json()
    await client.receive_json()
    assert len(runtime.listeners) == 1
    await client.close()
    await hass.async_block_till_done()
    assert runtime.listeners == []


# --- access -----------------------------------------------------------------


@pytest.mark.parametrize(
    "payload",
    [
        {"type": "keyframe_lights/config"},
        {"type": "keyframe_lights/lights"},
        {"type": "keyframe_lights/validate", "group": GROUP.to_dict()},
        {"type": "keyframe_lights/group/save", "group": GROUP.to_dict()},
        {"type": "keyframe_lights/group/delete", "group_id": "living"},
        {
            "type": "keyframe_lights/evaluate",
            "group": GROUP.to_dict(),
            "timeline_id": "weekday",
            "date": "2026-01-05",
        },
        {"type": "keyframe_lights/capture", "entity_ids": []},
        {"type": "keyframe_lights/status/subscribe"},
        {"type": "keyframe_lights/hold/release", "group_id": "living"},
    ],
)
async def test_commands_require_admin(
    hass: HomeAssistant, hass_ws_client, hass_read_only_access_token, runtime: FakeRuntime, payload
) -> None:
    client = await hass_ws_client(hass, hass_read_only_access_token)
    await client.send_json_auto_id(payload)
    msg = await client.receive_json()
    assert msg["error"]["code"] == "unauthorized"
    assert runtime.saved == runtime.deleted == runtime.listeners == runtime.released == []


async def test_not_loaded(hass: HomeAssistant, client) -> None:
    hass.data.pop(DOMAIN)
    msg = await _call(client, "keyframe_lights/config")
    assert msg["error"]["code"] == "not_loaded"
    msg = await _call(client, "keyframe_lights/hold/release", group_id="living")
    assert msg["error"]["code"] == "not_loaded"
