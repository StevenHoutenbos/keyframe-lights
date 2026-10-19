"""Preview on lights: preview/play, preview/scene, preview/stop with the real runtime."""

from __future__ import annotations

from dataclasses import replace
from datetime import timedelta
from typing import Any

import pytest
from homeassistant.core import HomeAssistant
from homeassistant.setup import async_setup_component
from keyframe_helpers import GROUP_LIGHT, brightness_pct, make_group, setup_integration, stored
from pytest_homeassistant_custom_component.common import async_fire_time_changed, mock_component

from custom_components.keyframe_lights import panel
from custom_components.keyframe_lights import preview as preview_module
from custom_components.keyframe_lights.const import STORAGE_KEY
from custom_components.keyframe_lights.engine.model import (
    LightGroup,
    LightSetting,
    Scene,
    Transition,
    TransitionKind,
)

pytestmark = pytest.mark.usefixtures("no_stagger", "noon")


def fading_group(group_id: str = "living") -> LightGroup:
    """make_group (Hold Group) with a Fade into the morning too: Night (20 %, 2200 K)
    from 20:00 to 06:50, Day (80 %, 4000 K) from 07:00 to 19:50."""
    group = make_group(group_id=group_id)
    tl = group.timelines["all"]
    morning, evening = tl.keyframes
    morning = replace(morning, transition=Transition(kind=TransitionKind.FADE, fade_minutes=10))
    return replace(group, timelines={"all": replace(tl, keyframes=(morning, evening))})


@pytest.fixture
async def client(hass: HomeAssistant, hass_ws_client, monkeypatch: pytest.MonkeyPatch):
    """A WebSocket client against the real commands; no panel or frontend."""

    async def _register(_hass: HomeAssistant) -> None:
        return None

    monkeypatch.setattr(panel, "async_register_panel", _register)
    monkeypatch.setattr(panel, "async_unregister_panel", lambda _hass: None)
    for component in ("frontend", "panel_custom", "repairs"):
        mock_component(hass, component)
    assert await async_setup_component(hass, "http", {})
    return await hass_ws_client(hass)


async def start(hass, config_entry, hass_storage, *groups, on: bool = True):
    hass_storage[STORAGE_KEY] = stored(*groups)
    runtime = await setup_integration(hass, config_entry)
    if on:
        await hass.services.async_call("light", "turn_on", {"entity_id": GROUP_LIGHT}, blocking=True)
        await hass.async_block_till_done()
    return runtime


async def call(client, msg_type: str, **payload: Any) -> dict[str, Any]:
    await client.send_json_auto_id({"type": msg_type, **payload})
    return await client.receive_json()


async def settle(hass: HomeAssistant, freezer, seconds: float = 15) -> None:
    freezer.tick(timedelta(seconds=seconds))
    async_fire_time_changed(hass)
    await hass.async_block_till_done()


def kelvin(hass: HomeAssistant, entity_id: str) -> int | None:
    return hass.states.get(entity_id).attributes.get("color_temp_kelvin")


def hold(runtime) -> dict:
    return runtime.status()["living"]["manual_hold"]


def scene_payload(brightness: float) -> dict[str, Any]:
    return Scene(
        id="warm", name="Warm", default=LightSetting(on=True, brightness=brightness, color_temp_kelvin=2700)
    ).to_dict()


# --- play -------------------------------------------------------------------


async def test_play_drives_the_timeline_then_hands_back(
    hass, config_entry, lights, hass_storage, client, noon
) -> None:
    runtime = await start(hass, config_entry, hass_storage, fading_group())
    assert brightness_pct(hass, "light.a") == 80
    sent_before = len(lights["light.a"].calls)

    # 2 lights -> 0.5 s ticks; 1 s of real time = 2 ticks of 12 h each, from 04:00.
    await client.send_json_auto_id(
        {
            "type": "keyframe_lights/preview/play",
            "group": fading_group().to_dict(),
            "timeline_id": "all",
            "date": "2026-10-19",
            "start_minute": 240,
            "duration_s": 1,
        }
    )
    msg = await client.receive_json()
    assert msg["success"], msg
    sub_id = msg["id"]

    events = []
    while True:
        msg = await client.receive_json()
        assert msg["id"] == sub_id and msg["type"] == "event"
        events.append(msg["event"])
        if msg["event"]["done"]:
            break
        if len(events) == 1:
            # While playing: the Group Light shows the Preview, the controller is quiet.
            await hass.async_block_till_done()
            assert runtime.status()["living"]["previewing"] is True
            assert hass.states.get(GROUP_LIGHT).attributes["previewing"] is True
        await settle(hass, noon, 0.5)
    assert events == [
        {"minute": 240, "day_offset": 0, "done": False},  # 04:00 Night
        {"minute": 960, "day_offset": 0, "done": False},  # 16:00 Day
        {"minute": 240, "day_offset": 1, "done": False},  # 04:00 next day, Night
        {"done": True},
    ]
    await hass.async_block_till_done()

    played = [data for _service, data, _ctx in lights["light.a"].calls[sent_before:]]
    # Night (20 %, 2200 K), Day (80 %, 4000 K), Night: Timeline values, no dimmer,
    # each with the tick as transition; then the controller takes the light back.
    assert [(round(d["brightness"] / 2.55), d["color_temp_kelvin"], d["transition"]) for d in played[:3]] == [
        (20, 2200, 0.5),
        (80, 4000, 0.5),
        (20, 2200, 0.5),
    ]
    assert played[3]["transition"] == 1.0
    assert brightness_pct(hass, "light.a") == 80  # noon: the Day scene again
    status = runtime.status()["living"]
    assert status["previewing"] is False
    assert status["manual_hold"] == {"group": False, "lights": []}
    assert status["dimmer_position"] == 0


async def test_play_unknown_timeline_or_bad_group(hass, config_entry, lights, hass_storage, client) -> None:
    await start(hass, config_entry, hass_storage, fading_group())
    msg = await call(
        client,
        "keyframe_lights/preview/play",
        group=fading_group().to_dict(),
        timeline_id="nope",
        date="2026-10-19",
    )
    assert msg["error"]["code"] == "not_found"
    msg = await call(
        client, "keyframe_lights/preview/play", group={"id": "x"}, timeline_id="all", date="2026-10-19"
    )
    assert msg["error"]["code"] == "invalid_format"


async def test_unsubscribe_ends_play(hass, config_entry, lights, hass_storage, client) -> None:
    runtime = await start(hass, config_entry, hass_storage, fading_group())
    msg = await call(
        client,
        "keyframe_lights/preview/play",
        group=fading_group().to_dict(),
        timeline_id="all",
        date="2026-10-19",
        start_minute=0,
        duration_s=60,
    )
    sub_id = msg["id"]
    assert (await client.receive_json())["event"]["minute"] == 0
    await hass.async_block_till_done()
    assert brightness_pct(hass, "light.a") == 20  # 00:00 Night
    msg = await call(client, "unsubscribe_events", subscription=sub_id)
    assert msg["success"]
    await hass.async_block_till_done()
    assert runtime.status()["living"]["previewing"] is False
    assert brightness_pct(hass, "light.a") == 80


# --- scene --------------------------------------------------------------------


async def test_scene_preview_updates_and_auto_stops(
    hass, config_entry, lights, hass_storage, client, noon
) -> None:
    """A draft group (never saved): its lights are restored when the Preview ends."""
    await start(hass, config_entry, hass_storage, on=False)
    lights["light.a"].external(brightness=128, kelvin=3000)
    await hass.async_block_till_done()
    draft = fading_group("draft").to_dict()

    msg = await call(client, "keyframe_lights/preview/scene", group=draft, scene=scene_payload(50))
    assert msg["success"] and msg["result"] == {}
    await hass.async_block_till_done()
    assert brightness_pct(hass, "light.a") == 50
    assert brightness_pct(hass, "light.b") == 50
    assert kelvin(hass, "light.a") == 2700
    assert lights["light.a"].last[1]["transition"] == 0.3

    msg = await call(client, "keyframe_lights/preview/scene", group=draft, scene=scene_payload(30))
    await hass.async_block_till_done()
    assert brightness_pct(hass, "light.a") == 30

    # Still running after 100 s; ends 120 s after the last update.
    await settle(hass, noon, 100)
    assert brightness_pct(hass, "light.a") == 30
    await settle(hass, noon, 21)
    assert brightness_pct(hass, "light.a") == 50  # 128 / 255
    assert kelvin(hass, "light.a") == 3000
    assert lights["light.a"].last[1]["transition"] == 1.0
    assert hass.states.get("light.b").state == "off"


async def test_scene_preview_suppresses_manual_change(
    hass, config_entry, lights, hass_storage, client, noon
) -> None:
    runtime = await start(hass, config_entry, hass_storage, fading_group())
    await settle(hass, noon)
    msg = await call(
        client, "keyframe_lights/preview/scene", group=fading_group().to_dict(), scene=scene_payload(50)
    )
    assert msg["success"]
    await hass.async_block_till_done()
    assert brightness_pct(hass, "light.a") == 50
    assert runtime.status()["living"]["previewing"] is True

    # Someone else changes a light meanwhile, and the Timeline's update comes due:
    # neither is acted on.
    lights["light.b"].external(brightness=255)
    await settle(hass, noon, 31)
    assert hold(runtime) == {"group": False, "lights": []}
    assert brightness_pct(hass, "light.a") == 50

    msg = await call(client, "keyframe_lights/preview/stop", group_id="living")
    assert msg["success"] and msg["result"] == {}
    await hass.async_block_till_done()
    assert runtime.status()["living"]["previewing"] is False
    assert brightness_pct(hass, "light.a") == 80
    assert brightness_pct(hass, "light.b") == 80
    # The lights' own late reports afterwards are not Manual Changes either.
    lights["light.a"].external(brightness=round(60 * 2.55))
    await hass.async_block_till_done()
    await settle(hass, noon)
    lights["light.b"].external(brightness=204, kelvin=4000)
    await hass.async_block_till_done()
    assert hold(runtime) == {"group": False, "lights": []}
    assert runtime.status()["living"]["dimmer_position"] == 0


async def test_stop_restores_when_paused(hass, config_entry, lights, hass_storage, client) -> None:
    runtime = await start(hass, config_entry, hass_storage, fading_group())
    await runtime.controllers["living"].async_set_paused(True)
    lights["light.a"].external(brightness=255, kelvin=5000)
    await hass.async_block_till_done()

    await call(
        client, "keyframe_lights/preview/scene", group=fading_group().to_dict(), scene=scene_payload(50)
    )
    await hass.async_block_till_done()
    assert brightness_pct(hass, "light.a") == 50
    await call(client, "keyframe_lights/preview/stop", group_id="living")
    await hass.async_block_till_done()
    assert brightness_pct(hass, "light.a") == 100
    assert kelvin(hass, "light.a") == 5000
    assert brightness_pct(hass, "light.b") == 80
    assert runtime.controllers["living"].paused is True


async def test_stop_restores_when_group_off(hass, config_entry, lights, hass_storage, client) -> None:
    runtime = await start(hass, config_entry, hass_storage, fading_group(), on=False)
    assert hass.states.get("light.a").state == "off"
    await call(
        client, "keyframe_lights/preview/scene", group=fading_group().to_dict(), scene=scene_payload(50)
    )
    await hass.async_block_till_done()
    assert hass.states.get("light.a").state == "on"
    await call(client, "keyframe_lights/preview/stop", group_id="living")
    await hass.async_block_till_done()
    assert hass.states.get("light.a").state == "off"
    assert hass.states.get(GROUP_LIGHT).state == "off"
    assert runtime.status()["living"]["previewing"] is False


async def test_new_preview_replaces_the_running_one(hass, config_entry, lights, hass_storage, client) -> None:
    await start(hass, config_entry, hass_storage, on=False)
    draft = fading_group("draft").to_dict()
    msg = await call(
        client,
        "keyframe_lights/preview/play",
        group=draft,
        timeline_id="all",
        date="2026-10-19",
        duration_s=60,
    )
    sub_id = msg["id"]
    assert (await client.receive_json())["event"]["done"] is False
    assert hass.states.get("light.a").state == "on"

    await client.send_json_auto_id(
        {"type": "keyframe_lights/preview/scene", "group": draft, "scene": scene_payload(30)}
    )
    # The replaced Play reports done; then the scene command's result.
    msgs = [await client.receive_json(), await client.receive_json()]
    assert {"id": sub_id, "type": "event", "event": {"done": True}} in msgs
    await hass.async_block_till_done()
    assert brightness_pct(hass, "light.a") == 30

    await call(client, "keyframe_lights/preview/stop", group_id="draft")
    await hass.async_block_till_done()
    # Restored to the state before the first Preview, not to what Play showed.
    assert hass.states.get("light.a").state == "off"


async def test_connection_close_ends_preview(
    hass, config_entry, lights, hass_storage, hass_ws_client, client
) -> None:
    await start(hass, config_entry, hass_storage, on=False)
    draft = fading_group("draft").to_dict()
    other = await hass_ws_client(hass)
    msg = await call(other, "keyframe_lights/preview/scene", group=draft, scene=scene_payload(30))
    assert msg["success"]
    await hass.async_block_till_done()
    assert hass.states.get("light.a").state == "on"
    await other.close()
    await hass.async_block_till_done()
    assert hass.states.get("light.a").state == "off"


async def test_unload_ends_preview(hass, config_entry, lights, hass_storage, client) -> None:
    await start(hass, config_entry, hass_storage, on=False)
    await call(
        client,
        "keyframe_lights/preview/scene",
        group=fading_group("draft").to_dict(),
        scene=scene_payload(30),
    )
    await hass.async_block_till_done()
    assert hass.states.get("light.a").state == "on"
    assert await hass.config_entries.async_unload(config_entry.entry_id)
    await hass.async_block_till_done()
    assert hass.states.get("light.a").state == "off"


async def test_stop_without_preview_is_fine(hass, config_entry, lights, hass_storage, client) -> None:
    await start(hass, config_entry, hass_storage, on=False)
    msg = await call(client, "keyframe_lights/preview/stop", group_id="nothing")
    assert msg["success"] and msg["result"] == {}


async def test_unsubscribe_after_play_finished(
    hass, config_entry, lights, hass_storage, client, noon
) -> None:
    await start(hass, config_entry, hass_storage, on=False)
    msg = await call(
        client,
        "keyframe_lights/preview/play",
        group=fading_group("draft").to_dict(),
        timeline_id="all",
        date="2026-10-19",
        duration_s=1,
    )
    sub_id = msg["id"]
    while not (await client.receive_json())["event"]["done"]:
        await settle(hass, noon, 0.5)
    await hass.async_block_till_done()
    assert hass.states.get("light.a").state == "off"  # restored
    msg = await call(client, "unsubscribe_events", subscription=sub_id)
    assert msg["success"]


async def test_stop_then_start_keeps_the_new_preview(
    hass, config_entry, lights, hass_storage, client
) -> None:
    """Messages are handled in order: a stop sent just before a new Preview does not
    cancel it, and the new Preview restores the states from before the first one."""
    runtime = await start(hass, config_entry, hass_storage, fading_group(), on=False)
    group = fading_group().to_dict()
    await call(client, "keyframe_lights/preview/scene", group=group, scene=scene_payload(50))
    await hass.async_block_till_done()
    await client.send_json_auto_id({"type": "keyframe_lights/preview/stop", "group_id": "living"})
    await client.send_json_auto_id(
        {"type": "keyframe_lights/preview/scene", "group": group, "scene": scene_payload(30)}
    )
    assert (await client.receive_json())["success"]
    assert (await client.receive_json())["success"]
    await hass.async_block_till_done()
    assert brightness_pct(hass, "light.a") == 30
    assert runtime.status()["living"]["previewing"] is True

    await call(client, "keyframe_lights/preview/stop", group_id="living")
    await hass.async_block_till_done()
    assert hass.states.get("light.a").state == "off"
    assert runtime.status()["living"]["previewing"] is False


def test_play_tick() -> None:
    assert preview_module.play_tick_s(1) == 0.5
    assert preview_module.play_tick_s(10) == pytest.approx(1.5)
