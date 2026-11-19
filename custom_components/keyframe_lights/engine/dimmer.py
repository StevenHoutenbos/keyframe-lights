"""Dimmer Level maths. Neutral = the scene's own brightness."""

from __future__ import annotations

import itertools
from collections.abc import Mapping
from dataclasses import replace

from . import color
from .model import BoostColor, Capabilities, DimmerState, Frame, LightGroup, LightSetting
from .scene import limit_to_capabilities

NEUTRAL_WHITE_KELVIN = 4000
# Brightness (HA %) at or below which a dimmed or boosted light counts as off. Absorbs
# float noise; real lights can't show less than 1/255 anyway.
OFF_BRIGHTNESS = 0.05


def neutral_brightness(frame: Frame) -> float:
    """Group brightness shown on the Group Light at neutral: mean brightness of lights
    that are on in the frame; 0 when none are."""
    on = [_brightness(s) for s in frame.lights.values() if s.on]
    return sum(on) / len(on) if on else 0.0


def state_for_requested_brightness(frame: Frame, requested_pct: float) -> DimmerState:
    """DimmerState that makes the Group Light show requested_pct (0-100).
    Below neutral N: position = requested/N - 1. Above: (requested - N) / (100 - N)."""
    requested = _clamp(requested_pct, 0.0, 100.0)
    neutral = neutral_brightness(frame)
    if requested <= neutral:
        # N = 0 lands here only for requested 0: the group is already dark at neutral.
        return DimmerState(position=requested / neutral - 1.0 if neutral > 0 else 0.0)
    # requested > N, so N < 100; with N = 0 (all off) any request is Boost.
    return DimmerState(position=(requested - neutral) / (100.0 - neutral))


def displayed_brightness(frame: Frame, state: DimmerState) -> float:
    """Inverse of state_for_requested_brightness."""
    position = _clamp(state.position, -1.0, 1.0)
    neutral = neutral_brightness(frame)
    if position <= 0:
        return neutral * (1.0 + position)
    return neutral + position * (100.0 - neutral)


def apply_dimmer(
    frame: Frame,
    state: DimmerState,
    group: LightGroup,
    capabilities: Mapping[str, Capabilities] | None = None,
) -> Frame:
    """Frame after the Dimmer Level.

    position < 0: each light's brightness = scene brightness * response(-position),
      response from group.dimmer_responses (piecewise-linear points (x, y)), default
      linear y = 1 - x. Lights reaching 0 are off.
    position > 0 (Boost): every light incl. those off in the scene goes from scene
      brightness toward 100 by `position`; colour stays the Timeline's, or blends toward
      4000K neutral white by `position` when group.boost_color is NEUTRAL_WHITE.

    Details:
    - Response points are sorted by x and clamped outside their range, except that
      position -1 is always all off (the Group Light shows 0 there).
    - Boost moves brightness linearly in HA brightness %, so the mean of the lights on in
      the scene is exactly displayed_brightness.
    - A light off in the scene that Boost switches on keeps the colour the Frame gives it
      (blends carry colour onto off lights); without one it takes the mean colour of the
      group's on lights (mired for all-CT, else OKLab as rgb), else 4000K.
    - With `capabilities`, each light's result is limited to what it can show
      (scene.limit_to_capabilities): no colour on a light without colour support,
      kelvin within its range, brightness 100 on an on/off light. Otherwise the light
      reports something other than it was sent and looks manually changed.
    """
    position = _clamp(state.position, -1.0, 1.0)
    if position == 0:
        return frame
    if position < 0:
        lights = {
            entity_id: _dim(setting, -position, group.dimmer_responses.get(entity_id))
            for entity_id, setting in frame.lights.items()
        }
    else:
        fallback = _mean_color(frame.lights.values()) or LightSetting(color_temp_kelvin=NEUTRAL_WHITE_KELVIN)
        neutral_white = group.boost_color == BoostColor.NEUTRAL_WHITE
        lights = {
            entity_id: _boost(setting, position, fallback, neutral_white)
            for entity_id, setting in frame.lights.items()
        }
    if capabilities:
        lights = {
            entity_id: limit_to_capabilities(setting, capabilities[entity_id])
            if entity_id in capabilities
            else setting
            for entity_id, setting in lights.items()
        }
    return replace(frame, lights=lights)


def dimmer_response(points: tuple[tuple[float, float], ...] | None, x: float) -> float:
    """Share of scene brightness (0..1) at x below neutral (0..1). Linear 1 - x by default."""
    if x >= 1.0:
        return 0.0
    if not points:
        return 1.0 - max(x, 0.0)
    pts = sorted(points)
    if x <= pts[0][0]:
        y = pts[0][1]
    elif x >= pts[-1][0]:
        y = pts[-1][1]
    else:
        y = pts[-1][1]
        for (x0, y0), (x1, y1) in itertools.pairwise(pts):
            if x0 <= x <= x1:
                y = y0 if x1 == x0 else y0 + (y1 - y0) * (x - x0) / (x1 - x0)
                break
    return _clamp(y, 0.0, 1.0)


# --- helpers ------------------------------------------------------------------


def _clamp(value: float, low: float, high: float) -> float:
    return max(low, min(high, value))


def _brightness(setting: LightSetting) -> float:
    if not setting.on:
        return 0.0
    return 100.0 if setting.brightness is None else setting.brightness


def _dim(setting: LightSetting, x: float, points: tuple[tuple[float, float], ...] | None) -> LightSetting:
    if not setting.on:
        return setting
    brightness = _brightness(setting) * dimmer_response(points, x)
    if brightness <= OFF_BRIGHTNESS:
        return replace(setting, on=False, brightness=0.0)
    return replace(setting, brightness=brightness)


def _boost(
    setting: LightSetting, position: float, fallback: LightSetting, neutral_white: bool
) -> LightSetting:
    base = _brightness(setting)
    brightness = base + position * (100.0 - base)
    if brightness <= OFF_BRIGHTNESS:
        return setting
    kelvin, rgb = setting.color_temp_kelvin, setting.rgb_color
    if not setting.on and kelvin is None and rgb is None:
        kelvin, rgb = fallback.color_temp_kelvin, fallback.rgb_color
    if neutral_white:
        kelvin, rgb = _toward_neutral_white(kelvin, rgb, position)
    return LightSetting(on=True, brightness=brightness, color_temp_kelvin=kelvin, rgb_color=rgb)


def _toward_neutral_white(
    kelvin: int | None, rgb: tuple[int, int, int] | None, t: float
) -> tuple[int | None, tuple[int, int, int] | None]:
    if kelvin is not None:
        mired = color.kelvin_to_mired(kelvin)
        target = color.kelvin_to_mired(NEUTRAL_WHITE_KELVIN)
        return round(color.mired_to_kelvin(mired + (target - mired) * t)), None
    if rgb is not None:
        a = color.rgb_to_oklab(rgb)
        b = color.rgb_to_oklab(color.kelvin_to_rgb(NEUTRAL_WHITE_KELVIN))
        return None, color.oklab_to_rgb(tuple(p + (q - p) * t for p, q in zip(a, b, strict=True)))
    return None, None


def _mean_color(settings) -> LightSetting | None:
    """Mean colour of the on lights: mired when all are CT, else OKLab (CT via kelvin_to_rgb)."""
    colored = [s for s in settings if s.on and (s.color_temp_kelvin is not None or s.rgb_color is not None)]
    if not colored:
        return None
    if all(s.rgb_color is None for s in colored):
        mired = sum(color.kelvin_to_mired(s.color_temp_kelvin) for s in colored) / len(colored)
        return LightSetting(color_temp_kelvin=round(color.mired_to_kelvin(mired)))
    labs = [
        color.rgb_to_oklab(
            s.rgb_color if s.rgb_color is not None else color.kelvin_to_rgb(s.color_temp_kelvin)
        )
        for s in colored
    ]
    mean = tuple(sum(lab[i] for lab in labs) / len(labs) for i in range(3))
    return LightSetting(rgb_color=color.oklab_to_rgb(mean))
