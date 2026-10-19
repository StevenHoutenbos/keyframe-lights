"""Helpers for the runtime/entity tests: a recording member light and a sample group."""

from __future__ import annotations

from datetime import datetime, time
from typing import Any

from homeassistant.components.light import (
    ATTR_BRIGHTNESS,
    ATTR_COLOR_TEMP_KELVIN,
    ColorMode,
    LightEntity,
    LightEntityFeature,
)
from homeassistant.core import Context, HomeAssistant
from homeassistant.util import dt as dt_util
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.keyframe_lights.const import STORAGE_KEY, STORAGE_VERSION
from custom_components.keyframe_lights.engine.model import (
    Config,
    HoldPolicy,
    Keyframe,
    KeyframeKind,
    LightGroup,
    LightSetting,
    Scene,
    Timeline,
    Transition,
    TransitionKind,
)

GROUP_LIGHT = "light.living_room"
PAUSE_SWITCH = "switch.living_room_timeline"


class FakeLight(LightEntity):
    """A colour-temperature bulb that records every command and its Context."""

    _attr_should_poll = False
    _attr_supported_color_modes = {ColorMode.COLOR_TEMP}
    _attr_color_mode = ColorMode.COLOR_TEMP
    _attr_supported_features = LightEntityFeature.TRANSITION
    _attr_min_color_temp_kelvin = 2000
    _attr_max_color_temp_kelvin = 6500

    def __init__(self, name: str) -> None:
        self._attr_name = name
        self._attr_unique_id = f"fake_{name}"
        self._attr_is_on = False
        self._attr_brightness = None
        self._attr_color_temp_kelvin = None
        self.calls: list[tuple[str, dict[str, Any], Context | None]] = []

    async def async_turn_on(self, **kwargs: Any) -> None:
        self.calls.append(("turn_on", kwargs, self._context))
        self._attr_is_on = True
        if ATTR_BRIGHTNESS in kwargs:
            self._attr_brightness = kwargs[ATTR_BRIGHTNESS]
        elif self._attr_brightness is None:
            self._attr_brightness = 255
        if ATTR_COLOR_TEMP_KELVIN in kwargs:
            self._attr_color_temp_kelvin = kwargs[ATTR_COLOR_TEMP_KELVIN]
        elif self._attr_color_temp_kelvin is None:
            self._attr_color_temp_kelvin = 4000
        self.async_write_ha_state()

    async def async_turn_off(self, **kwargs: Any) -> None:
        self.calls.append(("turn_off", kwargs, self._context))
        self._attr_is_on = False
        self.async_write_ha_state()

    @property
    def last(self) -> tuple[str, dict[str, Any]]:
        service, data, _context = self.calls[-1]
        return service, data

    def external(self, *, on: bool = True, brightness: int | None = None, kelvin: int | None = None) -> None:
        """A Manual Change: written with a fresh Context, like another app would."""
        self._attr_is_on = on
        if brightness is not None:
            self._attr_brightness = brightness
        if kelvin is not None:
            self._attr_color_temp_kelvin = kelvin
        self.async_set_context(Context())
        self.async_write_ha_state()

    def set_available(self, available: bool) -> None:
        self._attr_available = available
        self.async_set_context(Context())
        self.async_write_ha_state()


def local(hour: int, minute: int = 0, second: int = 0, day: int = 19) -> datetime:
    """A moment on Monday 19 October 2026 (or `day`), in the test time zone."""
    return datetime(2026, 10, day, hour, minute, second, tzinfo=dt_util.get_default_time_zone())


def make_group(
    *,
    group_id: str = "living",
    name: str = "Living room",
    lights: tuple[str, ...] = ("light.a", "light.b"),
    hold_policy: HoldPolicy = HoldPolicy.HOLD_GROUP,
    day_brightness: float = 80,
    evening: Keyframe | None = None,
) -> LightGroup:
    """Day scene (80 %, 4000 K) from 07:00; Night scene (20 %, 2200 K) from 20:00 via a
    10 minute Fade. Between 07:00 and 19:50 the Timeline holds the Day scene exactly."""
    morning = Keyframe(id="k_morning", scene_id="day", kind=KeyframeKind.CLOCK, clock_time=time(7, 0))
    evening = evening or evening_keyframe()
    return LightGroup(
        id=group_id,
        name=name,
        lights=lights,
        hold_policy=hold_policy,
        scenes={
            "day": Scene(
                id="day",
                name="Day",
                default=LightSetting(on=True, brightness=day_brightness, color_temp_kelvin=4000),
            ),
            "night": Scene(
                id="night",
                name="Night",
                default=LightSetting(on=True, brightness=20, color_temp_kelvin=2200),
            ),
        },
        timelines={
            "all": Timeline(
                id="all", name="Every day", weekdays=frozenset(range(7)), keyframes=(morning, evening)
            )
        },
    )


def evening_keyframe(**kwargs: Any) -> Keyframe:
    return Keyframe(
        id="k_evening",
        scene_id="night",
        kind=KeyframeKind.CLOCK,
        clock_time=time(20, 0),
        transition=Transition(kind=TransitionKind.FADE, fade_minutes=10),
        **kwargs,
    )


def stored(*groups: LightGroup) -> dict[str, Any]:
    """hass_storage contents holding these groups."""
    return {
        "version": STORAGE_VERSION,
        "minor_version": 1,
        "key": STORAGE_KEY,
        "data": Config(groups={g.id: g for g in groups}).to_dict(),
    }


async def setup_integration(hass: HomeAssistant, entry: MockConfigEntry) -> Any:
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry.runtime_data


def brightness_pct(hass: HomeAssistant, entity_id: str) -> float | None:
    value = hass.states.get(entity_id).attributes.get("brightness")
    return None if value is None else round(value / 255 * 100)
