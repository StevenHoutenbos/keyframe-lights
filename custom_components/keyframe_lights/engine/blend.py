"""Blending between two resolved Light Settings."""

from __future__ import annotations

from . import color
from .model import Capabilities, LightSetting
from .scene import limit_to_capabilities

# A blended brightness at or below this (%) is off: invisible, and below HA's 1/255 step.
OFF_THRESHOLD = 0.05

_Colour = tuple[int | None, tuple[int, int, int] | None]  # (color_temp_kelvin, rgb_color)


def _brightness(setting: LightSetting) -> float:
    if setting.on is False:
        return 0.0
    return 100.0 if setting.brightness is None else setting.brightness


def _colour(setting: LightSetting) -> _Colour | None:
    if setting.on is False or (setting.color_temp_kelvin is None and setting.rgb_color is None):
        return None
    return setting.color_temp_kelvin, setting.rgb_color


def _lerp(a: float, b: float, t: float) -> float:
    return a + (b - a) * t


def _blend_rgb(a: tuple[int, int, int], b: tuple[int, int, int], t: float) -> tuple[int, int, int]:
    """OKLab blend; the result is rescaled so its peak channel moves linearly between the
    inputs' peaks (rgb_color is chromaticity, brightness lives separately)."""
    lab_a, lab_b = color.rgb_to_oklab(a), color.rgb_to_oklab(b)
    mixed = color.oklab_to_rgb(tuple(_lerp(x, y, t) for x, y in zip(lab_a, lab_b)))  # type: ignore[arg-type]
    peak = max(mixed)
    target = _lerp(max(a), max(b), t)
    if peak <= 0:
        return mixed
    return tuple(min(255, round(c * target / peak)) for c in mixed)  # type: ignore[return-value]


def _blend_colour(a: _Colour, b: _Colour, t: float) -> _Colour:
    (kelvin_a, rgb_a), (kelvin_b, rgb_b) = a, b
    if rgb_a is None and rgb_b is None:
        mired = _lerp(color.kelvin_to_mired(kelvin_a), color.kelvin_to_mired(kelvin_b), t)  # type: ignore[arg-type]
        return round(color.mired_to_kelvin(mired)), None
    rgb_a = rgb_a if rgb_a is not None else color.kelvin_to_rgb(kelvin_a)  # type: ignore[arg-type]
    rgb_b = rgb_b if rgb_b is not None else color.kelvin_to_rgb(kelvin_b)  # type: ignore[arg-type]
    return None, _blend_rgb(rgb_a, rgb_b, t)


def blend_settings(a: LightSetting, b: LightSetting, t: float, capabilities: Capabilities) -> LightSetting:
    """Setting at eased progress t from a (t=0) to b (t=1).

    - Off counts as brightness 0; brightness blends in perceptual space; result is
      off only when its brightness reaches 0.
    - A side that is off or has no colour borrows the other side's colour.
    - CT -> CT blends in mired; any pair involving rgb blends in OKLab (CT converted
      via color.kelvin_to_rgb), result expressed as rgb_color.

    t is clamped to 0..1. "Reaches 0" means <= OFF_THRESHOLD; an off result has
    brightness 0 and keeps the blended colour. The result is limited to `capabilities`.
    """
    t = min(max(t, 0.0), 1.0)
    lightness = _lerp(
        color.brightness_to_perceptual(_brightness(a)), color.brightness_to_perceptual(_brightness(b)), t
    )
    brightness = round(color.perceptual_to_brightness(lightness), 3)
    on = brightness > OFF_THRESHOLD

    colour_a, colour_b = _colour(a), _colour(b)
    colour = (
        _blend_colour(colour_a or colour_b, colour_b or colour_a, t) if colour_a or colour_b else (None, None)
    )
    result = LightSetting(
        on=on, brightness=brightness if on else 0.0, color_temp_kelvin=colour[0], rgb_color=colour[1]
    )
    return limit_to_capabilities(result, capabilities)
