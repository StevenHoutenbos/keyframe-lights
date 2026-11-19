"""States a light reports that differ from what we sent without anyone changing it.

Each would put the Light Group on Manual Hold "outside Home Assistant (device or app)"
at the light's next state report (here: one brightness step lower, as a Hue bridge sends
after a transition).
"""

from __future__ import annotations

from datetime import time, timedelta
from typing import Any

import pytest
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError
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


class FlakyLight(FakeLight):
    """A colour temperature bulb whose next command fails (bridge busy, bulb unreachable)."""

    fail_next = False

    async def async_turn_on(self, **kwargs: Any) -> None:
        if self.fail_next:
            self.fail_next = False
            raise HomeAssistantError("bridge did not answer")
        await super().async_turn_on(**kwargs)


@pytest.fixture
async def lamp(hass: HomeAssistant) -> FlakyLight:
    light = FlakyLight("lamp")
    setup_test_component_platform(hass, "light", [light])
    assert await async_setup_component(hass, "light", {"light": {"platform": "test"}})
    await hass.async_block_till_done()
    return light


def group(setting: LightSetting) -> LightGroup:
    return LightGroup(
        id="living",
        name="Living room",
        lights=("light.lamp",),
        hold_policy=HoldPolicy.HOLD_GROUP,
        scenes={"s": Scene(id="s", name="Reading", default=setting)},
        timelines={
            "all": Timeline(
                id="all",
                name="Every day",
                weekdays=frozenset(range(7)),
                keyframes=(Keyframe(id="k", scene_id="s", kind=KeyframeKind.CLOCK, clock_time=time(7, 0)),),
            )
        },
    )


async def start(hass, config_entry, hass_storage, setting: LightSetting) -> Any:
    hass_storage[STORAGE_KEY] = stored(group(setting))
    runtime = await setup_integration(hass, config_entry)
    await hass.services.async_call("light", "turn_on", {"entity_id": GROUP_LIGHT}, blocking=True)
    await hass.async_block_till_done()
    return runtime


async def settle(hass: HomeAssistant, freezer) -> None:
    freezer.tick(timedelta(seconds=15))
    async_fire_time_changed(hass)
    await hass.async_block_till_done()


def report_one_step_lower(hass: HomeAssistant, light: FakeLight) -> None:
    light.external(brightness=hass.states.get(light.entity_id).attributes["brightness"] - 1)


def held(runtime) -> bool:
    return runtime.status()["living"]["manual_hold"]["group"]


async def test_light_setting_without_colour_is_not_a_manual_change(
    hass, config_entry, lamp, hass_storage, noon
) -> None:
    """A Light Setting with only brightness leaves the colour alone; the bulb reports its
    own colour temperature, which is not a Manual Change."""
    runtime = await start(hass, config_entry, hass_storage, LightSetting(on=True, brightness=60))
    assert hass.states.get("light.lamp").attributes["color_temp_kelvin"] is not None
    await settle(hass, noon)
    report_one_step_lower(hass, lamp)
    await hass.async_block_till_done()
    assert not held(runtime)


async def test_light_setting_without_colour_still_detects_brightness(
    hass, config_entry, lamp, hass_storage, noon
) -> None:
    runtime = await start(hass, config_entry, hass_storage, LightSetting(on=True, brightness=60))
    await settle(hass, noon)
    lamp.external(brightness=255)
    await hass.async_block_till_done()
    assert held(runtime)


async def test_failed_command_is_not_a_manual_change(hass, config_entry, lamp, hass_storage, noon) -> None:
    """The light never got our command: its later report is not someone else's change,
    and the next update sends the command again."""
    runtime = await start(hass, config_entry, hass_storage, LightSetting(on=True, brightness=80, color_temp_kelvin=2700))
    await settle(hass, noon)  # 12:00:15
    lamp.fail_next = True
    # Dim to 40 % with the Group Light: sent at once with a 1 s transition, and it fails.
    await hass.services.async_call(
        "light", "turn_on", {"entity_id": GROUP_LIGHT, "brightness_pct": 40}, blocking=True
    )
    await hass.async_block_till_done()
    assert hass.states.get("light.lamp").attributes["brightness"] == 204  # still 80 %
    noon.tick(timedelta(seconds=12))  # 12:00:27: past that command's in-flight window
    async_fire_time_changed(hass)
    await hass.async_block_till_done()
    report_one_step_lower(hass, lamp)
    await hass.async_block_till_done()
    assert not held(runtime)
    noon.tick(timedelta(seconds=4))  # 12:00:31: the next update sends it again
    async_fire_time_changed(hass)
    await hass.async_block_till_done()
    assert lamp.last[1]["brightness"] == 102
