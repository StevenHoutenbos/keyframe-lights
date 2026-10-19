"""In-memory simulated lights (DEV ONLY), configured in configuration.yaml:

light:
  - platform: kl_sim
    lights:
      - id: living_color          # -> light.<slug of name>, unique_id kl_sim_<id>
        name: Living Color
        modes: [color_temp, hs]   # any of onoff, brightness, color_temp, hs, rgb
        min_kelvin: 2000
        max_kelvin: 6500
        simulate_transition: true # report a few intermediate states during a transition

Service kl_sim.set_available (entity target, available: bool, power_on_default: bool)
makes a light unavailable and back, like a bulb switched off at the wall (with
power_on_default it returns on at full brightness, as many bulbs do).
"""

from __future__ import annotations

import asyncio
from typing import Any

import voluptuous as vol
from homeassistant.components.light import (
    ATTR_BRIGHTNESS,
    ATTR_COLOR_TEMP_KELVIN,
    ATTR_HS_COLOR,
    ATTR_RGB_COLOR,
    ATTR_TRANSITION,
    ColorMode,
    LightEntity,
    LightEntityFeature,
)
from homeassistant.components.light import (
    PLATFORM_SCHEMA as LIGHT_PLATFORM_SCHEMA,
)
from homeassistant.const import ATTR_ENTITY_ID
from homeassistant.core import HomeAssistant, ServiceCall
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.util import color as color_util

from . import DOMAIN

_MODES = {
    "onoff": ColorMode.ONOFF,
    "brightness": ColorMode.BRIGHTNESS,
    "color_temp": ColorMode.COLOR_TEMP,
    "hs": ColorMode.HS,
    "rgb": ColorMode.RGB,
}

LIGHT_SCHEMA = vol.Schema(
    {
        vol.Required("id"): cv.string,
        vol.Required("name"): cv.string,
        vol.Required("modes"): vol.All(cv.ensure_list, [vol.In(list(_MODES))]),
        vol.Optional("min_kelvin", default=2000): cv.positive_int,
        vol.Optional("max_kelvin", default=6500): cv.positive_int,
        vol.Optional("simulate_transition", default=False): cv.boolean,
        vol.Optional("initial_on", default=False): cv.boolean,
    }
)
PLATFORM_SCHEMA = LIGHT_PLATFORM_SCHEMA.extend({vol.Required("lights"): [LIGHT_SCHEMA]})

TRANSITION_STEPS = 3


async def async_setup_platform(
    hass: HomeAssistant, config: dict[str, Any], async_add_entities: AddEntitiesCallback, discovery_info=None
) -> None:
    lights = [SimLight(light) for light in config["lights"]]
    async_add_entities(lights)
    registry = hass.data.setdefault(DOMAIN, {})
    for light in lights:
        registry[light.unique_id] = light

    # A plain (not entity) service: HA skips unavailable entities for entity
    # services, so an entity service could never bring a light back.
    async def _set_available(call: ServiceCall) -> None:
        wanted = set(call.data[ATTR_ENTITY_ID])
        for light in hass.data[DOMAIN].values():
            if light.entity_id in wanted:
                await light.async_set_available(call.data["available"], call.data["power_on_default"])

    if not hass.services.has_service(DOMAIN, "set_available"):
        hass.services.async_register(
            DOMAIN,
            "set_available",
            _set_available,
            vol.Schema(
                {
                    vol.Required(ATTR_ENTITY_ID): cv.entity_ids,
                    vol.Required("available"): cv.boolean,
                    vol.Optional("power_on_default", default=False): cv.boolean,
                }
            ),
        )


class SimLight(LightEntity):
    _attr_should_poll = False

    def __init__(self, conf: dict[str, Any]) -> None:
        modes = {_MODES[m] for m in conf["modes"]}
        if ColorMode.ONOFF in modes and len(modes) > 1:
            modes.discard(ColorMode.ONOFF)
        if ColorMode.BRIGHTNESS in modes and len(modes) > 1:
            modes.discard(ColorMode.BRIGHTNESS)
        self._attr_unique_id = f"kl_sim_{conf['id']}"
        self._attr_name = conf["name"]
        self._attr_supported_color_modes = modes
        self._attr_supported_features = LightEntityFeature.TRANSITION
        self._attr_min_color_temp_kelvin = conf["min_kelvin"]
        self._attr_max_color_temp_kelvin = conf["max_kelvin"]
        self._simulate = conf["simulate_transition"]
        self._attr_is_on = conf["initial_on"]
        self._attr_available = True
        self._attr_brightness = 255 if modes != {ColorMode.ONOFF} else None
        self._attr_color_mode = (
            ColorMode.COLOR_TEMP if ColorMode.COLOR_TEMP in modes else next(iter(sorted(modes)))
        )
        self._attr_color_temp_kelvin = 3000 if ColorMode.COLOR_TEMP in modes else None
        self._attr_hs_color = (30.0, 50.0) if ColorMode.HS in modes else None
        self._attr_rgb_color = (255, 180, 120) if ColorMode.RGB in modes else None
        self._ramp: asyncio.Task | None = None

    async def async_set_available(self, available: bool, power_on_default: bool = False) -> None:
        """power_on_default: come back on at full brightness, like a bulb powered at the wall."""
        self._cancel_ramp()
        self._attr_available = available
        if available and power_on_default:
            self._attr_is_on = True
            if self._attr_brightness is not None:
                self._attr_brightness = 255
        self.async_write_ha_state()

    async def async_turn_on(self, **kwargs: Any) -> None:
        modes = self._attr_supported_color_modes
        start = self._attr_brightness if self._attr_is_on else 0
        if ATTR_BRIGHTNESS in kwargs and self._attr_brightness is not None:
            self._attr_brightness = kwargs[ATTR_BRIGHTNESS]
        if ATTR_COLOR_TEMP_KELVIN in kwargs and ColorMode.COLOR_TEMP in modes:
            self._attr_color_temp_kelvin = kwargs[ATTR_COLOR_TEMP_KELVIN]
            self._attr_color_mode = ColorMode.COLOR_TEMP
        if ATTR_HS_COLOR in kwargs and ColorMode.HS in modes:
            self._attr_hs_color = kwargs[ATTR_HS_COLOR]
            self._attr_color_mode = ColorMode.HS
        if ATTR_RGB_COLOR in kwargs and ColorMode.RGB in modes:
            self._attr_rgb_color = kwargs[ATTR_RGB_COLOR]
            self._attr_color_mode = ColorMode.RGB
        elif ATTR_RGB_COLOR in kwargs and ColorMode.HS in modes:
            self._attr_hs_color = color_util.color_RGB_to_hs(*kwargs[ATTR_RGB_COLOR])
            self._attr_color_mode = ColorMode.HS
        self._attr_is_on = True
        self._start_ramp(start, kwargs.get(ATTR_TRANSITION))
        self.async_write_ha_state()

    async def async_turn_off(self, **kwargs: Any) -> None:
        self._cancel_ramp()
        self._attr_is_on = False
        self.async_write_ha_state()

    def _cancel_ramp(self) -> None:
        if self._ramp is not None and not self._ramp.done():
            self._ramp.cancel()
        self._ramp = None

    def _start_ramp(self, start: int | None, transition: float | None) -> None:
        """Report a few intermediate brightness states, like a real bulb that
        reports while fading. Later reports carry a fresh Context, as many
        integrations (Zigbee2MQTT, ZHA polling) do."""
        self._cancel_ramp()
        target = self._attr_brightness
        if not self._simulate or not transition or start is None or target is None or start == target:
            return

        async def _ramp() -> None:
            for step in range(1, TRANSITION_STEPS):
                await asyncio.sleep(transition / TRANSITION_STEPS)
                self._attr_brightness = round(start + (target - start) * step / TRANSITION_STEPS)
                self.async_write_ha_state()
            await asyncio.sleep(transition / TRANSITION_STEPS)
            self._attr_brightness = target
            self.async_write_ha_state()

        # Show the start first; the ramp walks to the target.
        self._attr_brightness = start
        self._ramp = self.hass.async_create_background_task(_ramp(), f"kl_sim ramp {self.entity_id}")
