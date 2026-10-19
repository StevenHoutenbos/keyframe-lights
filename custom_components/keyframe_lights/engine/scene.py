"""Resolving a Scene into concrete Light Settings for real lights."""

from __future__ import annotations

from .model import Capabilities, LightSetting, Scene, ValidationIssue


def resolve_light_setting(scene: Scene, entity_id: str, capabilities: Capabilities) -> LightSetting:
    """Per-field merge of the light's Light Setting over the Scene Default, then limited
    to capabilities: colour -> nearest colour temperature without colour support,
    colour temperature clamped to min/max kelvin, no colour at all for brightness-only,
    brightness 100 for on/off-only. Result has `on` set (default True) and brightness
    set when on (default 100). A light in neither the scene nor its default is on at 100."""
    raise NotImplementedError


def scene_capability_issues(scene: Scene, capabilities: dict[str, Capabilities]) -> list[ValidationIssue]:
    """Warnings (code unsupported_setting) for Light Settings a light can't show exactly."""
    raise NotImplementedError


def capture_light_setting(state: str, attributes: dict) -> LightSetting:
    """A Light Setting from an HA light state + attributes (for Capture)."""
    raise NotImplementedError
