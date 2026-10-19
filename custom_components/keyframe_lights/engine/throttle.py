"""Deciding when and what to send to a light."""

from __future__ import annotations

from .model import Capabilities, LightSetting

BRIGHTNESS_THRESHOLD = 1.0  # perceived lightness points
MIRED_THRESHOLD = 3.0
OKLAB_THRESHOLD = 0.01


def is_visible_change(last_sent: LightSetting | None, target: LightSetting) -> bool:
    """True when the change from last_sent is perceptible (or on/off changed, or nothing sent yet)."""
    raise NotImplementedError


def service_call(target: LightSetting, capabilities: Capabilities, transition_s: float) -> tuple[str, dict]:
    """(service, data) for HA's light domain: ("turn_off", {...}) or ("turn_on", {brightness_pct,
    color_temp_kelvin | rgb_color, transition}) — only attributes the light supports."""
    raise NotImplementedError


def small_steps(last_sent: LightSetting, target: LightSetting, interval_s: float) -> list[tuple[float, LightSetting]]:
    """For lights that ignore `transition`: intermediate (delay_s, setting) steps between
    last_sent and target spread over interval_s, each just above the visibility threshold."""
    raise NotImplementedError
