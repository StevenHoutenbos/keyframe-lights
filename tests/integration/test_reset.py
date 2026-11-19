"""Reset: hand a Light Group back to the Timeline (Lovelace card, #20)."""

from __future__ import annotations

import pytest
from homeassistant.core import HomeAssistant
from keyframe_helpers import GROUP_LIGHT, brightness_pct
from test_hold_cause import settle, start, status

pytestmark = pytest.mark.usefixtures("panel_calls", "no_stagger", "noon")


async def reset(hass: HomeAssistant) -> None:
    await hass.services.async_call("keyframe_lights", "reset", {"entity_id": GROUP_LIGHT}, blocking=True)
    await hass.async_block_till_done()


async def test_reset_ends_a_manual_hold(hass, config_entry, lights, hass_storage, noon) -> None:
    runtime = await start(hass, config_entry, hass_storage)
    await settle(hass, noon)
    lights["light.a"].external(brightness=38)
    await hass.async_block_till_done()
    assert status(runtime)["manual_hold"]["group"] is True

    attributes = hass.states.get(GROUP_LIGHT).attributes
    assert attributes["manual_hold"] is True
    assert attributes["manual_hold_source"] == "device"
    assert attributes["manual_hold_source_name"] is None
    assert attributes["manual_hold_at"].startswith("20")

    await reset(hass)

    assert status(runtime)["manual_hold"] == {"group": False, "lights": []}
    assert brightness_pct(hass, "light.a") == 80
    assert hass.states.get(GROUP_LIGHT).attributes["manual_hold_source"] is None


async def test_reset_returns_the_dimmer_level_to_neutral(
    hass, config_entry, lights, hass_storage, noon
) -> None:
    runtime = await start(hass, config_entry, hass_storage)
    await settle(hass, noon)
    await hass.services.async_call(
        "light", "turn_on", {"entity_id": GROUP_LIGHT, "brightness": 90}, blocking=True
    )
    await hass.async_block_till_done()
    assert status(runtime)["dimmer_position"] < 0
    assert hass.states.get(GROUP_LIGHT).attributes["dimmer_position"] < 0
    assert brightness_pct(hass, "light.a") < 80

    await reset(hass)

    assert status(runtime)["dimmer_position"] == 0
    assert hass.states.get(GROUP_LIGHT).attributes["dimmer_position"] == 0
    assert brightness_pct(hass, "light.a") == 80
    assert hass.states.get(GROUP_LIGHT).state == "on"


async def test_reset_keeps_a_group_that_is_off_off(hass, config_entry, lights, hass_storage, noon) -> None:
    await start(hass, config_entry, hass_storage)
    await hass.services.async_call("light", "turn_off", {"entity_id": GROUP_LIGHT}, blocking=True)
    await hass.async_block_till_done()

    await reset(hass)

    assert hass.states.get(GROUP_LIGHT).state == "off"


async def test_card_attributes_describe_the_timeline(hass, config_entry, lights, hass_storage, noon) -> None:
    await start(hass, config_entry, hass_storage)
    await settle(hass, noon)

    attributes = hass.states.get(GROUP_LIGHT).attributes
    assert attributes["active_timeline_name"] == "Every day"
    assert attributes["selected_timeline"] is None
    assert attributes["next_keyframe_scene"] == "Night"
    assert attributes["next_keyframe_at"].startswith("20") and "T20:00:00" in attributes["next_keyframe_at"]
    assert attributes["dimmer_position"] == 0
