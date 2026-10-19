"""Group Light, the update loop and Timeline Pause."""

from __future__ import annotations

from dataclasses import replace
from datetime import timedelta

import pytest
from homeassistant.const import STATE_OFF, STATE_ON
from homeassistant.core import HomeAssistant
from keyframe_helpers import GROUP_LIGHT, PAUSE_SWITCH, brightness_pct, make_group, setup_integration, stored
from pytest_homeassistant_custom_component.common import async_fire_time_changed

from custom_components.keyframe_lights.const import STORAGE_KEY

pytestmark = pytest.mark.usefixtures("panel_calls", "no_stagger", "noon")


@pytest.fixture
async def runtime(hass: HomeAssistant, config_entry, lights, hass_storage):
    hass_storage[STORAGE_KEY] = stored(make_group())
    return await setup_integration(hass, config_entry)


async def light_on(hass: HomeAssistant, **data) -> None:
    await hass.services.async_call("light", "turn_on", {"entity_id": GROUP_LIGHT, **data}, blocking=True)
    await hass.async_block_till_done()


async def light_off(hass: HomeAssistant) -> None:
    await hass.services.async_call("light", "turn_off", {"entity_id": GROUP_LIGHT}, blocking=True)
    await hass.async_block_till_done()


async def tick(hass: HomeAssistant, freezer, seconds: float = 30) -> None:
    freezer.tick(timedelta(seconds=seconds))
    async_fire_time_changed(hass)
    await hass.async_block_till_done()


async def test_turn_on_follows_the_timeline(hass: HomeAssistant, runtime, lights) -> None:
    await light_on(hass)
    for eid in ("light.a", "light.b"):
        state = hass.states.get(eid)
        assert state.state == STATE_ON
        assert brightness_pct(hass, eid) == 80
        assert state.attributes["color_temp_kelvin"] == 4000
    group_light = hass.states.get(GROUP_LIGHT)
    assert group_light.state == STATE_ON
    assert brightness_pct(hass, GROUP_LIGHT) == 80
    assert group_light.attributes["supported_color_modes"] == ["brightness"]
    assert group_light.attributes["active_timeline"] == "all"
    assert group_light.attributes["previous_keyframe"] == "k_morning"
    assert group_light.attributes["next_keyframe"] == "k_evening"
    assert group_light.attributes["manual_hold"] is False
    assert group_light.attributes["held_lights"] == []
    assert group_light.attributes["paused"] is False
    assert group_light.attributes["previewing"] is False


async def test_turn_off_switches_members_off(hass: HomeAssistant, runtime, lights) -> None:
    await light_on(hass)
    await light_off(hass)
    assert hass.states.get("light.a").state == STATE_OFF
    assert hass.states.get("light.b").state == STATE_OFF
    assert hass.states.get(GROUP_LIGHT).state == STATE_OFF
    # Nothing is sent while the group is off, but the Timeline keeps evaluating.
    calls = len(lights["light.a"].calls)
    await runtime.async_save_group(make_group(day_brightness=50))
    await hass.async_block_till_done()
    assert len(lights["light.a"].calls) == calls
    assert runtime.status()["living"]["previous_keyframe_id"] == "k_morning"


async def test_dimming_below_and_above_neutral(hass: HomeAssistant, runtime, lights) -> None:
    await light_on(hass, brightness_pct=40)
    assert brightness_pct(hass, "light.a") == 40
    assert brightness_pct(hass, GROUP_LIGHT) == 40
    assert runtime.status()["living"]["dimmer_position"] == pytest.approx(-0.5, abs=0.01)

    # Boost: above the scene's own brightness every light rises toward full.
    await light_on(hass, brightness_pct=90)
    assert brightness_pct(hass, "light.a") == 90
    assert runtime.status()["living"]["dimmer_position"] == pytest.approx(0.5, abs=0.01)


async def test_turning_back_on_resets_the_dimmer(hass: HomeAssistant, runtime, lights) -> None:
    await light_on(hass, brightness_pct=40)
    await light_off(hass)
    await light_on(hass)
    assert runtime.status()["living"]["dimmer_position"] == 0
    assert brightness_pct(hass, "light.a") == 80


async def test_group_light_transition_is_passed_on(hass: HomeAssistant, runtime, lights) -> None:
    await light_on(hass, transition=7)
    assert lights["light.a"].last[1]["transition"] == 7


async def test_update_loop_sends_only_visible_changes(hass: HomeAssistant, runtime, lights, noon) -> None:
    await light_on(hass)
    calls = len(lights["light.a"].calls)
    await tick(hass, noon)
    assert len(lights["light.a"].calls) == calls  # nothing changed

    # A Scene edit reaches the lights at the next update, with transition = interval.
    await runtime.async_save_group(make_group(day_brightness=50))
    await hass.async_block_till_done()
    assert brightness_pct(hass, "light.a") == 50
    assert lights["light.a"].last[1]["transition"] == 30
    calls = len(lights["light.a"].calls)
    await tick(hass, noon)
    assert len(lights["light.a"].calls) == calls

    # Changes below the visibility threshold are not sent.
    await runtime.async_save_group(make_group(day_brightness=50.2))
    await hass.async_block_till_done()
    assert len(lights["light.a"].calls) == calls


async def test_update_interval_is_configurable(hass: HomeAssistant, runtime, lights, noon) -> None:
    await light_on(hass)
    group = replace(make_group(), update_interval_s=120)
    await runtime.async_save_group(group)
    await hass.async_block_till_done()
    # Change the scene behind the controller's back by swapping in a new frame source.
    runtime.controllers["living"].group = replace(group, scenes=make_group(day_brightness=30).scenes)
    await tick(hass, noon, 60)
    assert brightness_pct(hass, "light.a") == 80
    await tick(hass, noon, 61)
    assert brightness_pct(hass, "light.a") == 30
    assert lights["light.a"].last[1]["transition"] == 120


async def test_timeline_pause(hass: HomeAssistant, runtime, lights, noon) -> None:
    await light_on(hass)
    await hass.services.async_call("switch", "turn_off", {"entity_id": PAUSE_SWITCH}, blocking=True)
    await hass.async_block_till_done()
    assert hass.states.get(PAUSE_SWITCH).state == STATE_OFF
    assert hass.states.get(GROUP_LIGHT).attributes["paused"] is True

    calls = len(lights["light.a"].calls)
    await runtime.async_save_group(make_group(day_brightness=50))
    await tick(hass, noon)
    assert len(lights["light.a"].calls) == calls  # no automatic commands

    # The Group Light still dims the members using the current frame.
    await light_on(hass, brightness_pct=25)
    assert brightness_pct(hass, "light.a") == 25

    # Resuming catches up straight away.
    await light_on(hass, brightness_pct=50)  # back to neutral (scene is now 50 %)
    await runtime.async_save_group(make_group(day_brightness=60))
    await hass.services.async_call("switch", "turn_on", {"entity_id": PAUSE_SWITCH}, blocking=True)
    await hass.async_block_till_done()
    assert hass.states.get(PAUSE_SWITCH).state == STATE_ON
    assert brightness_pct(hass, "light.a") == 60


async def test_commands_are_staggered(hass: HomeAssistant, runtime, lights, monkeypatch) -> None:
    from custom_components.keyframe_lights import controller as controller_module

    await light_on(hass)
    monkeypatch.setattr(controller_module, "STAGGER_WINDOW_S", 0.2)
    sleeps: list[float] = []
    real_sleep = controller_module.asyncio.sleep

    async def fake_sleep(delay: float) -> None:
        sleeps.append(delay)
        await real_sleep(0)

    monkeypatch.setattr(controller_module.asyncio, "sleep", fake_sleep)
    await runtime.async_save_group(make_group(day_brightness=50))
    await hass.async_block_till_done()
    assert [s for s in sleeps if s] == [pytest.approx(0.1)]
    assert brightness_pct(hass, "light.a") == brightness_pct(hass, "light.b") == 50


async def test_unknown_member_light_is_skipped(hass: HomeAssistant, runtime, lights) -> None:
    await runtime.async_save_group(make_group(lights=("light.a", "light.b", "light.ghost")))
    await light_on(hass)
    assert brightness_pct(hass, "light.a") == 80


async def test_superseded_stagger_resends_lights_it_had_not_reached(
    hass: HomeAssistant, runtime, lights, noon, monkeypatch
) -> None:
    import asyncio
    from types import SimpleNamespace

    from custom_components.keyframe_lights import controller as controller_module

    await light_on(hass)
    gate = asyncio.Event()

    async def wait_for_gate(_delay: float) -> None:
        await gate.wait()

    monkeypatch.setattr(controller_module, "STAGGER_WINDOW_S", 10.0)
    monkeypatch.setattr(
        controller_module, "asyncio", SimpleNamespace(sleep=wait_for_gate, gather=asyncio.gather, Task=asyncio.Task)
    )
    await runtime.async_save_group(make_group(day_brightness=50))
    await asyncio.sleep(0)
    assert brightness_pct(hass, "light.a") == 50
    assert brightness_pct(hass, "light.b") == 80  # still waiting its turn

    # A one-light command (here a light rejoining after being unavailable) supersedes
    # the staggered update; light.b, which it had not reached, is sent at the next one.
    lights["light.a"].set_available(False)
    lights["light.a"].set_available(True)
    await asyncio.sleep(0)
    assert brightness_pct(hass, "light.b") == 80
    monkeypatch.setattr(controller_module, "STAGGER_WINDOW_S", 0.0)
    gate.set()
    await tick(hass, noon)
    assert brightness_pct(hass, "light.a") == brightness_pct(hass, "light.b") == 50
