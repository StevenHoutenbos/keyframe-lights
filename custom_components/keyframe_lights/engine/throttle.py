"""Deciding when and what to send to a light."""

from __future__ import annotations

import math

from . import color
from .model import Capabilities, LightSetting

BRIGHTNESS_THRESHOLD = 1.0  # perceived lightness points
MIRED_THRESHOLD = 3.0
OKLAB_THRESHOLD = 0.01

# HA turns brightness_pct into round(pct * 255 / 100); below this an "on" command would
# become brightness 0, which HA treats as off.
MIN_ON_BRIGHTNESS_PCT = 0.4
# Small steps are never sent closer together than this.
MIN_STEP_INTERVAL_S = 1.0


def is_visible_change(
    last_sent: LightSetting | None, target: LightSetting, colour_tolerance: float = 1.0
) -> bool:
    """True when the change from last_sent is perceptible (or on/off changed, or nothing sent yet).
    A colour change counts from colour_tolerance times its threshold."""
    if last_sent is None:
        return True
    if bool(last_sent.on) != bool(target.on):
        return True
    if not target.on:
        return False
    brightness, colour = _distance_ratios(last_sent, target)
    return brightness >= 1.0 or colour >= colour_tolerance


def service_call(target: LightSetting, capabilities: Capabilities, transition_s: float) -> tuple[str, dict]:
    """(service, data) for HA's light domain: ("turn_off", {...}) or ("turn_on", {brightness_pct,
    color_temp_kelvin | rgb_color, transition}) — only attributes the light supports.

    brightness_pct is rounded to 0.1 and kept >= MIN_ON_BRIGHTNESS_PCT so an on light
    never rounds to off. Colour is converted to what the light supports: CT -> rgb via
    kelvin_to_rgb, rgb -> nearest CT; kelvin clamped to the light's min/max.
    """
    transition = round(max(transition_s, 0.0), 1)
    if not target.on or (target.brightness is not None and target.brightness <= 0):
        return "turn_off", {"transition": transition}
    data: dict = {}
    if capabilities.brightness and target.brightness is not None:
        data["brightness_pct"] = max(MIN_ON_BRIGHTNESS_PCT, min(100.0, round(target.brightness, 1)))
    kelvin, rgb = target.color_temp_kelvin, target.rgb_color
    if kelvin is not None:
        if capabilities.color_temp:
            data["color_temp_kelvin"] = _clamp_kelvin(kelvin, capabilities)
        elif capabilities.color:
            data["rgb_color"] = tuple(color.kelvin_to_rgb(kelvin))
    elif rgb is not None:
        if capabilities.color:
            data["rgb_color"] = tuple(rgb)
        elif capabilities.color_temp:
            data["color_temp_kelvin"] = _clamp_kelvin(color.rgb_to_kelvin(rgb), capabilities)
    data["transition"] = transition
    return "turn_on", data


def small_steps(
    last_sent: LightSetting, target: LightSetting, interval_s: float
) -> list[tuple[float, LightSetting]]:
    """For lights that ignore `transition`: intermediate (delay_s, setting) steps between
    last_sent and target spread over interval_s, each just above the visibility threshold.

    delay_s counts from now; the first step goes out at 0 and the last step is target
    itself, one step-length before interval_s. The step count is the largest that keeps
    the biggest-moving attribute's step at or above its threshold, capped so steps are
    at least MIN_STEP_INTERVAL_S apart. On/off changes and invisible changes are a
    single immediate step. Brightness moves in perceived lightness, CT in mired, and any
    pair involving rgb in OKLab (as rgb).
    """
    if not (last_sent.on and target.on):
        return [(0.0, target)]
    max_count = max(1, math.floor(interval_s / MIN_STEP_INTERVAL_S))
    ratio = min(max(_distance_ratios(last_sent, target)), max_count)
    count = max(1, math.floor(ratio + 1e-9))
    step_s = max(interval_s, 0.0) / count
    steps = [(i * step_s, _lerp(last_sent, target, (i + 1) / count)) for i in range(count - 1)]
    steps.append(((count - 1) * step_s, target))
    return steps


# --- helpers ------------------------------------------------------------------


def _clamp_kelvin(kelvin: float, capabilities: Capabilities) -> int:
    if capabilities.min_kelvin is not None:
        kelvin = max(kelvin, capabilities.min_kelvin)
    if capabilities.max_kelvin is not None:
        kelvin = min(kelvin, capabilities.max_kelvin)
    return round(kelvin)


def _lightness(setting: LightSetting) -> float:
    if not setting.on:
        return 0.0
    return color.brightness_to_perceptual(100.0 if setting.brightness is None else setting.brightness)


def _lab(setting: LightSetting) -> tuple[float, float, float]:
    rgb = (
        setting.rgb_color if setting.rgb_color is not None else color.kelvin_to_rgb(setting.color_temp_kelvin)
    )
    return color.rgb_to_oklab(rgb)


def _distance_ratios(a: LightSetting, b: LightSetting) -> tuple[float, float]:
    """(brightness, colour) change of two on settings, each in units of its threshold."""
    brightness = abs(_lightness(a) - _lightness(b)) / BRIGHTNESS_THRESHOLD
    a_has, b_has = _has_color(a), _has_color(b)
    if not a_has and not b_has:
        colour = 0.0
    elif a_has != b_has:
        colour = math.inf  # colour appears or disappears
    elif a.rgb_color is None and b.rgb_color is None:
        mired = abs(color.kelvin_to_mired(a.color_temp_kelvin) - color.kelvin_to_mired(b.color_temp_kelvin))
        colour = mired / MIRED_THRESHOLD
    else:
        colour = math.dist(_lab(a), _lab(b)) / OKLAB_THRESHOLD
    return brightness, colour


def _has_color(setting: LightSetting) -> bool:
    return setting.color_temp_kelvin is not None or setting.rgb_color is not None


def _lerp(a: LightSetting, b: LightSetting, t: float) -> LightSetting:
    """Setting t of the way from a to b (both on)."""
    lightness = _lightness(a) + (_lightness(b) - _lightness(a)) * t
    brightness = color.perceptual_to_brightness(lightness)
    if not (_has_color(a) and _has_color(b)):
        return LightSetting(
            on=True, brightness=brightness, color_temp_kelvin=b.color_temp_kelvin, rgb_color=b.rgb_color
        )
    if a.rgb_color is None and b.rgb_color is None:
        ma, mb = color.kelvin_to_mired(a.color_temp_kelvin), color.kelvin_to_mired(b.color_temp_kelvin)
        kelvin = round(color.mired_to_kelvin(ma + (mb - ma) * t))
        return LightSetting(on=True, brightness=brightness, color_temp_kelvin=kelvin)
    la, lb = _lab(a), _lab(b)
    rgb = color.oklab_to_rgb(tuple(p + (q - p) * t for p, q in zip(la, lb, strict=True)))
    return LightSetting(on=True, brightness=brightness, rgb_color=rgb)
