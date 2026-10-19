"""Fades, Auto On and Reset Dimmer as the clock moves through the Timeline."""

from __future__ import annotations

from dataclasses import replace
from datetime import datetime, time

import pytest
from homeassistant.core import HomeAssistant
from keyframe_helpers import (
    GROUP_LIGHT,
    brightness_pct,
    evening_keyframe,
    local,
    make_group,
    setup_integration,
    stored,
)
from pytest_homeassistant_custom_component.common import async_fire_time_changed

from custom_components.keyframe_lights.const import STORAGE_KEY
from custom_components.keyframe_lights.engine.model import HoldPolicy, Keyframe, KeyframeKind

pytestmark = pytest.mark.usefixtures("panel_calls", "no_stagger", "noon")


async def move_to(hass: HomeAssistant, freezer, moment: datetime) -> None:
    freezer.move_to(moment)
    async_fire_time_changed(hass, moment)
    await hass.async_block_till_done()


async def group_on(hass: HomeAssistant, **data) -> None:
    await hass.services.async_call("light", "turn_on", {"entity_id": GROUP_LIGHT, **data}, blocking=True)
    await hass.async_block_till_done()


async def test_fade_is_sent_once_with_its_own_transition(
    hass, config_entry, lights, hass_storage, noon
) -> None:
    hass_storage[STORAGE_KEY] = stored(make_group())
    await setup_integration(hass, config_entry)
    await group_on(hass)
    calls = len(lights["light.a"].calls)

    # The controller wakes at the Fade start (19:50) without waiting for an interval.
    await move_to(hass, noon, local(19, 50, 0))
    service, data = lights["light.a"].last
    assert len(lights["light.a"].calls) == calls + 1
    assert service == "turn_on"
    assert data["color_temp_kelvin"] == 2200  # straight to the Night scene ...
    assert round(data["brightness"] / 2.55) == 20
    assert data["transition"] == pytest.approx(600, abs=1)  # ... over the whole Fade

    # The bulb performs the Fade itself: nothing more is sent during it or on arrival.
    await move_to(hass, noon, local(19, 55))
    await move_to(hass, noon, local(20, 0, 1))
    assert len(lights["light.a"].calls) == calls + 1
    assert hass.states.get(GROUP_LIGHT).attributes["previous_keyframe"] == "k_evening"


async def test_auto_on_at_fade_start_once_per_occurrence(
    hass, config_entry, lights, hass_storage, noon
) -> None:
    hass_storage[STORAGE_KEY] = stored(make_group(evening=evening_keyframe(auto_on=True)))
    runtime = await setup_integration(hass, config_entry)
    assert hass.states.get(GROUP_LIGHT).state == "off"

    await move_to(hass, noon, local(19, 49))
    assert hass.states.get(GROUP_LIGHT).state == "off"

    await move_to(hass, noon, local(19, 50, 0))
    assert hass.states.get(GROUP_LIGHT).state == "on"
    assert hass.states.get("light.a").state == "on"
    assert lights["light.a"].last[1]["transition"] == pytest.approx(600, abs=1)

    # Switched off again during the Fade: Auto On does not fire a second time.
    await hass.services.async_call("light", "turn_off", {"entity_id": GROUP_LIGHT}, blocking=True)
    await move_to(hass, noon, local(19, 55))
    await move_to(hass, noon, local(20, 30))
    assert hass.states.get(GROUP_LIGHT).state == "off"
    assert runtime.status()["living"]["is_on"] is False

    # ... but it does the next day.
    await move_to(hass, noon, local(19, 50, 30, day=20))
    assert hass.states.get(GROUP_LIGHT).state == "on"


async def test_auto_on_with_blend_starts_at_previous_keyframe(
    hass, config_entry, lights, hass_storage, noon
) -> None:
    morning_auto = Keyframe(
        id="k_morning", scene_id="day", kind=KeyframeKind.CLOCK, clock_time=time(7, 0), auto_on=True
    )
    group = make_group()
    timeline = group.timelines["all"]
    timeline = replace(timeline, keyframes=(morning_auto, timeline.keyframes[1]))
    group = replace(group, timelines={"all": timeline})
    hass_storage[STORAGE_KEY] = stored(group)
    await setup_integration(hass, config_entry)
    assert hass.states.get(GROUP_LIGHT).state == "off"
    # The Blend into the morning keyframe starts at the evening keyframe (20:00).
    await move_to(hass, noon, local(20, 0, 1))
    assert hass.states.get(GROUP_LIGHT).state == "on"


async def test_auto_on_respects_timeline_pause(hass, config_entry, lights, hass_storage, noon) -> None:
    hass_storage[STORAGE_KEY] = stored(make_group(evening=evening_keyframe(auto_on=True)))
    runtime = await setup_integration(hass, config_entry)
    await runtime.controllers["living"].async_set_paused(True)
    await move_to(hass, noon, local(19, 51))
    assert hass.states.get(GROUP_LIGHT).state == "off"


async def test_reset_dimmer_at_keyframe_arrival(hass, config_entry, lights, hass_storage, noon) -> None:
    hass_storage[STORAGE_KEY] = stored(
        make_group(hold_policy=HoldPolicy.HOLD_LIGHT, evening=evening_keyframe(reset_dimmer=True))
    )
    runtime = await setup_integration(hass, config_entry)
    await group_on(hass, brightness_pct=40)
    await move_to(hass, noon, local(12, 1))
    lights["light.b"].external(brightness=255)
    await hass.async_block_till_done()
    status = runtime.status()["living"]
    assert status["dimmer_position"] == pytest.approx(-0.5, abs=0.01)
    assert status["manual_hold"]["lights"] == ["light.b"]

    await move_to(hass, noon, local(20, 0, 1))
    status = runtime.status()["living"]
    assert status["dimmer_position"] == 0
    assert status["manual_hold"] == {"group": False, "lights": []}
    assert brightness_pct(hass, "light.b") == 20  # back on the Timeline, Night scene
    assert brightness_pct(hass, GROUP_LIGHT) == 20


async def test_keyframe_without_reset_keeps_the_dimmer(hass, config_entry, lights, hass_storage, noon) -> None:
    hass_storage[STORAGE_KEY] = stored(make_group())
    runtime = await setup_integration(hass, config_entry)
    await group_on(hass, brightness_pct=40)
    await move_to(hass, noon, local(20, 0, 1))
    assert runtime.status()["living"]["dimmer_position"] == pytest.approx(-0.5, abs=0.01)
    assert brightness_pct(hass, "light.a") == 10  # half of the Night scene's 20 %
