"""Manual Change detection on colour bulbs that report rgb_color derived from xy (Hue).

Home Assistant derives rgb_color from xy/hs at full value (brightness is separate), so a
light sent rgb 251, 136, 57 reports about 255, 140, 60 (#48). And the bulb settles a few
thousandths off the xy it was sent (#50). Neither is a Manual Change.
"""

from __future__ import annotations

from datetime import time, timedelta
from typing import Any

import pytest
from homeassistant.components.light import ATTR_XY_COLOR, ColorMode
from homeassistant.core import Context, HomeAssistant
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


class XyLight(FakeLight):
    """A Hue-like colour bulb: colour temperature and xy, no native rgb."""

    _attr_supported_color_modes = {ColorMode.COLOR_TEMP, ColorMode.XY}

    def __init__(self, name: str) -> None:
        super().__init__(name)
        self._attr_xy_color = None

    async def async_turn_on(self, **kwargs: Any) -> None:
        if ATTR_XY_COLOR in kwargs:
            self._attr_color_mode = ColorMode.XY
            self._attr_xy_color = kwargs[ATTR_XY_COLOR]
        await super().async_turn_on(**kwargs)

    def report(self, brightness: int, xy: tuple[float, float] | None = None) -> None:
        """A state report from the bridge with its own Context."""
        self._attr_brightness = brightness
        if xy is not None:
            self._attr_xy_color = xy
        self.async_set_context(Context())
        self.async_write_ha_state()


@pytest.fixture
async def xy_light(hass: HomeAssistant) -> XyLight:
    light = XyLight("a")
    setup_test_component_platform(hass, "light", [light])
    assert await async_setup_component(hass, "light", {"light": {"platform": "test"}})
    await hass.async_block_till_done()
    return light


def amber_group(brightness: float = 43, rgb: tuple[int, int, int] = (251, 136, 57)) -> LightGroup:
    return LightGroup(
        id="living",
        name="Living room",
        lights=("light.a",),
        hold_policy=HoldPolicy.HOLD_GROUP,
        scenes={"amber": Scene(id="amber", name="Amber", default=LightSetting(on=True, brightness=brightness, rgb_color=rgb))},
        timelines={
            "all": Timeline(
                id="all",
                name="Every day",
                weekdays=frozenset(range(7)),
                keyframes=(Keyframe(id="k", scene_id="amber", kind=KeyframeKind.CLOCK, clock_time=time(7, 0)),),
            )
        },
    )


async def start(hass, config_entry, hass_storage, noon, group: LightGroup | None = None) -> Any:
    hass_storage[STORAGE_KEY] = stored(group or amber_group())
    runtime = await setup_integration(hass, config_entry)
    await hass.services.async_call("light", "turn_on", {"entity_id": GROUP_LIGHT}, blocking=True)
    await hass.async_block_till_done()
    noon.tick(timedelta(seconds=15))  # past the in-flight window
    async_fire_time_changed(hass)
    await hass.async_block_till_done()
    return runtime


async def test_full_value_rgb_report_is_not_a_manual_change(
    hass, config_entry, xy_light, hass_storage, noon
) -> None:
    runtime = await start(hass, config_entry, hass_storage, noon)
    assert hass.states.get("light.a").attributes["color_mode"] == ColorMode.XY
    assert max(hass.states.get("light.a").attributes["rgb_color"]) == 255
    # The bridge reports one brightness step lower: a state change, but no visible one.
    xy_light.report(brightness=109)
    await hass.async_block_till_done()
    assert runtime.status()["living"]["manual_hold"]["group"] is False


async def test_bulb_settling_slightly_off_the_sent_colour_is_not_a_manual_change(
    hass, config_entry, xy_light, hass_storage, noon
) -> None:
    """Seen on a Hue bulb: sent xy 0.328, 0.146 (rgb 214, 65, 255), reported 0.328, 0.148."""
    runtime = await start(hass, config_entry, hass_storage, noon, amber_group(97, (214, 65, 255)))
    assert hass.states.get("light.a").attributes["xy_color"] == (0.328, 0.146)
    xy_light.report(brightness=246, xy=(0.328, 0.148))
    await hass.async_block_till_done()
    assert runtime.status()["living"]["manual_hold"]["group"] is False


async def test_different_colour_is_still_a_manual_change(
    hass, config_entry, xy_light, hass_storage, noon
) -> None:
    runtime = await start(hass, config_entry, hass_storage, noon)
    xy_light.report(brightness=110, xy=(0.17, 0.7))  # green
    await hass.async_block_till_done()
    assert runtime.status()["living"]["manual_hold"]["group"] is True
