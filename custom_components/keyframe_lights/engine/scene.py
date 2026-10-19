"""Resolving a Scene into concrete Light Settings for real lights."""

from __future__ import annotations

from dataclasses import replace

from . import color
from .model import Capabilities, LightSetting, Scene, ValidationIssue

# HA color modes whose state carries a meaningful rgb_color.
_COLOR_MODES = frozenset({"hs", "xy", "rgb", "rgbw", "rgbww"})


def merge_light_setting(scene: Scene, entity_id: str) -> LightSetting:
    """The light's Light Setting over the Scene Default, field by field. The two colour
    fields travel together: if the light sets either, both come from the light."""
    base = scene.default or LightSetting()
    own = scene.lights.get(entity_id)
    if own is None:
        return base
    own_colour = own.color_temp_kelvin is not None or own.rgb_color is not None
    colour_from = own if own_colour else base
    return LightSetting(
        on=own.on if own.on is not None else base.on,
        brightness=own.brightness if own.brightness is not None else base.brightness,
        color_temp_kelvin=colour_from.color_temp_kelvin,
        rgb_color=colour_from.rgb_color,
    )


def _clamp_kelvin(kelvin: float, capabilities: Capabilities) -> int:
    if capabilities.min_kelvin is not None:
        kelvin = max(kelvin, capabilities.min_kelvin)
    if capabilities.max_kelvin is not None:
        kelvin = min(kelvin, capabilities.max_kelvin)
    return round(kelvin)


def limit_to_capabilities(setting: LightSetting, capabilities: Capabilities) -> LightSetting:
    """A Light Setting the light can show: colour -> nearest colour temperature without
    colour support, colour temperature -> rgb on colour-only lights, colour temperature
    clamped to min/max kelvin, no colour for brightness-only or on/off-only lights,
    brightness 100 (when on) for on/off-only lights."""
    kelvin, rgb = setting.color_temp_kelvin, setting.rgb_color
    if not capabilities.brightness or not (capabilities.color or capabilities.color_temp):
        kelvin = rgb = None
    elif rgb is not None and not capabilities.color:
        kelvin, rgb = _clamp_kelvin(color.rgb_to_kelvin(rgb), capabilities), None
    elif kelvin is not None and not capabilities.color_temp:
        kelvin, rgb = None, color.kelvin_to_rgb(kelvin)
    elif kelvin is not None:
        kelvin = _clamp_kelvin(kelvin, capabilities)
    brightness = setting.brightness
    if not capabilities.brightness and setting.on:
        brightness = 100.0
    return replace(setting, brightness=brightness, color_temp_kelvin=kelvin, rgb_color=rgb)


def resolve_light_setting(scene: Scene, entity_id: str, capabilities: Capabilities) -> LightSetting:
    """Per-field merge of the light's Light Setting over the Scene Default, then limited
    to capabilities: colour -> nearest colour temperature without colour support,
    colour temperature clamped to min/max kelvin, no colour at all for brightness-only,
    brightness 100 for on/off-only. Result has `on` set (default True) and brightness
    set when on (default 100). A light in neither the scene nor its default is on at 100.

    Also: colour temperature becomes rgb on lights with colour but no colour temperature
    support, and brightness <= 0 counts as off. An off light has brightness 0 and keeps
    its (limited) colour, which a Blend ignores anyway.
    """
    merged = merge_light_setting(scene, entity_id)
    brightness = 100.0 if merged.brightness is None else min(max(float(merged.brightness), 0.0), 100.0)
    on = merged.on is not False and brightness > 0
    resolved = replace(merged, on=on, brightness=brightness if on else 0.0)
    return limit_to_capabilities(resolved, capabilities)


def _issue(scene: Scene, entity_id: str, message: str) -> ValidationIssue:
    return ValidationIssue(
        code="unsupported_setting",
        message=message,
        severity="warning",
        scene_id=scene.id,
        entity_id=entity_id,
    )


def scene_capability_issues(scene: Scene, capabilities: dict[str, Capabilities]) -> list[ValidationIssue]:
    """Warnings (code unsupported_setting) for Light Settings a light can't show exactly.

    Checked for every light in `capabilities` (the group's lights), after the Scene
    Default merge; lights that are off in the scene are skipped. Colour temperature on a
    colour-only light is shown via rgb and not reported. A light without any colour
    control is only reported when its own Light Setting sets a colour: the Scene Default
    applies to all lights, so a dimmer or switch not taking its colour is expected.
    """
    issues: list[ValidationIssue] = []
    for entity_id, caps in capabilities.items():
        setting = merge_light_setting(scene, entity_id)
        if setting.on is False:
            continue
        own = scene.lights.get(entity_id)
        own_colour = own is not None and (own.color_temp_kelvin is not None or own.rgb_color is not None)
        if not caps.brightness:
            if setting.brightness is not None and setting.brightness < 100:
                issues.append(_issue(scene, entity_id, f"{entity_id} can only switch on/off; shown at 100 %"))
            if own_colour:
                issues.append(_issue(scene, entity_id, f"{entity_id} has no colour control; colour ignored"))
            continue
        if not (caps.color or caps.color_temp):
            if own_colour:
                issues.append(_issue(scene, entity_id, f"{entity_id} has no colour control; colour ignored"))
        elif setting.rgb_color is not None and not caps.color:
            kelvin = _clamp_kelvin(color.rgb_to_kelvin(setting.rgb_color), caps)
            issues.append(
                _issue(scene, entity_id, f"{entity_id} has no colour support; shown as nearest {kelvin} K")
            )
        elif setting.color_temp_kelvin is not None and caps.color_temp:
            kelvin = setting.color_temp_kelvin
            clamped = _clamp_kelvin(kelvin, caps)
            if clamped != kelvin:
                issues.append(
                    _issue(
                        scene,
                        entity_id,
                        f"{entity_id} supports {caps.min_kelvin}-{caps.max_kelvin} K; "
                        f"{kelvin} K shown as {clamped} K",
                    )
                )
    return issues


def capture_light_setting(state: str, attributes: dict) -> LightSetting:
    """A Light Setting from an HA light state + attributes (for Capture).

    Anything but "on" captures as off. Brightness 0-255 -> % (1 decimal; 100 when the
    light reports none). Colour follows color_mode: color_temp -> color_temp_kelvin,
    colour modes -> rgb_color, other modes -> no colour. Without color_mode, a reported
    color_temp_kelvin wins over rgb_color.
    """
    if state != "on":
        return LightSetting(on=False)
    raw = attributes.get("brightness")
    brightness = 100.0 if raw is None else round(min(max(raw, 0), 255) / 255 * 100, 1)
    kelvin = attributes.get("color_temp_kelvin")
    if kelvin is None and attributes.get("color_temp"):
        kelvin = color.mired_to_kelvin(attributes["color_temp"])
    rgb = attributes.get("rgb_color")
    mode = attributes.get("color_mode")
    if mode == "color_temp" or (mode is None and kelvin is not None):
        return LightSetting(
            on=True, brightness=brightness, color_temp_kelvin=round(kelvin) if kelvin is not None else None
        )
    if (mode in _COLOR_MODES or mode is None) and rgb is not None:
        return LightSetting(on=True, brightness=brightness, rgb_color=tuple(int(c) for c in rgb))  # type: ignore[arg-type]
    return LightSetting(on=True, brightness=brightness)
