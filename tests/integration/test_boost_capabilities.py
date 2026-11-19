"""The Dimmer Level's result is limited to what each light can show.

Boost switches on lights that are off in the Scene and gives them the group's colour. A
light without colour support reports no colour, so Manual Change detection compared it
with a colour it could never show and put the group on Manual Hold "outside Home
Assistant (device or app)" at its next state report.
"""

from __future__ import annotations

from datetime import time, timedelta
from typing import Any

import pytest
from homeassistant.components.light import ColorMode
from homeassistant.core import HomeAssistant
from homeassistant.setup import async_setup_component
from keyframe_helpers import GROUP_LIGHT, FakeLight, setup_integration, stored
from pytest_homeassistant_custom_component.common import async_fire_time_changed, setup_test_component_platform

from custom_components.keyframe_lights.const import STORAGE_KEY
from custom_components.keyframe_lights.engine.model import (
    HoldPolicy,
    Keyframe,
    KeyframeKind,
    LightGroup,
    LightSetting,
    Scene,
    Timeline,
)

pytestmark = pytest.mark.usefixtures("panel_calls", "no_stagger", "noon")


class DimmableLight(FakeLight):
    """A white bulb: brightness only, no colour."""

    _attr_supported_color_modes = {ColorMode.BRIGHTNESS}
    _attr_color_mode = ColorMode.BRIGHTNESS


@pytest.fixture
async def mixed_lights(hass: HomeAssistant) -> dict[str, FakeLight]:
    """light.lamp (colour temperature) and light.ceiling (brightness only)."""
    entities = [FakeLight("lamp"), DimmableLight("ceiling")]
    setup_test_component_platform(hass, "light", entities)
    assert await async_setup_component(hass, "light", {"light": {"platform": "test"}})
    await hass.async_block_till_done()
    return {entity.entity_id: entity for entity in entities}


def night_group() -> LightGroup:
    """Night: the lamp on at 20 %, 2200 K; the ceiling light off."""
    return LightGroup(
        id="living",
        name="Living room",
        lights=("light.lamp", "light.ceiling"),
        hold_policy=HoldPolicy.HOLD_GROUP,
        scenes={
            "night": Scene(
                id="night",
                name="Night",
                default=LightSetting(on=True, brightness=20, color_temp_kelvin=2200),
                lights={"light.ceiling": LightSetting(on=False)},
            )
        },
        timelines={
            "all": Timeline(
                id="all",
                name="Every day",
                weekdays=frozenset(range(7)),
                keyframes=(Keyframe(id="k", scene_id="night", kind=KeyframeKind.CLOCK, clock_time=time(7, 0)),),
            )
        },
    )


async def settle(hass: HomeAssistant, freezer) -> None:
    """Let the in-flight window of the last command pass."""
    freezer.tick(timedelta(seconds=15))
    async_fire_time_changed(hass)
    await hass.async_block_till_done()


async def test_boosted_brightness_only_light_is_not_a_manual_change(
    hass, config_entry, mixed_lights, hass_storage, noon
) -> None:
    hass_storage[STORAGE_KEY] = stored(night_group())
    runtime: Any = await setup_integration(hass, config_entry)
    # Boost: the Group Light above the Scene's own 20 % switches the ceiling light on.
    await hass.services.async_call(
        "light", "turn_on", {"entity_id": GROUP_LIGHT, "brightness_pct": 60}, blocking=True
    )
    await hass.async_block_till_done()
    ceiling = hass.states.get("light.ceiling")
    assert ceiling.state == "on"
    assert "color_temp_kelvin" not in mixed_lights["light.ceiling"].last[1]
    await settle(hass, noon)
    # A later state report from the bulb with its own Context: one brightness step lower,
    # as a Hue bridge sends after a transition. Not a visible change.
    mixed_lights["light.ceiling"].external(brightness=ceiling.attributes["brightness"] - 1)
    await hass.async_block_till_done()
    assert runtime.status()["living"]["manual_hold"] == {"group": False, "lights": []}


async def test_real_change_on_a_boosted_brightness_only_light_still_counts(
    hass, config_entry, mixed_lights, hass_storage, noon
) -> None:
    hass_storage[STORAGE_KEY] = stored(night_group())
    runtime: Any = await setup_integration(hass, config_entry)
    await hass.services.async_call(
        "light", "turn_on", {"entity_id": GROUP_LIGHT, "brightness_pct": 60}, blocking=True
    )
    await hass.async_block_till_done()
    await settle(hass, noon)
    mixed_lights["light.ceiling"].external(brightness=20)
    await hass.async_block_till_done()
    assert runtime.status()["living"]["manual_hold"]["group"] is True
