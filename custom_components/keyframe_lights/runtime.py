"""Runtime: owns the stored Config and one controller per Light Group.

This module's public surface (KeyframeLightsRuntime's public methods) is the
contract used by websocket_api.py and the entity platforms; see docs/plan.md.
"""

from __future__ import annotations

from collections.abc import Callable
from typing import Any

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import CALLBACK_TYPE, HomeAssistant

from .engine.model import Capabilities, Config, LightGroup, Location, ValidationIssue


class KeyframeLightsRuntime:
    """Stored in entry.runtime_data and hass.data[DOMAIN]."""

    def __init__(self, hass: HomeAssistant, entry: ConfigEntry) -> None:
        self.hass = hass
        self.entry = entry

    # --- lifecycle ---
    async def async_load(self) -> None:
        raise NotImplementedError

    async def async_start(self) -> None:
        raise NotImplementedError

    async def async_stop(self) -> None:
        raise NotImplementedError

    # --- config ---
    @property
    def config(self) -> Config:
        raise NotImplementedError

    @property
    def location(self) -> Location:
        raise NotImplementedError

    def capabilities(self, entity_id: str) -> Capabilities:
        """From the light's current state attributes (supported_color_modes, min/max kelvin)."""
        raise NotImplementedError

    def validate_group(self, group: LightGroup) -> list[ValidationIssue]:
        """engine validation for `group` as if saved into the current config."""
        raise NotImplementedError

    async def async_save_group(self, group: LightGroup) -> list[ValidationIssue]:
        """Validate; if no error-severity issues, persist, (re)create entities and
        controller. Returns the issues either way."""
        raise NotImplementedError

    async def async_delete_group(self, group_id: str) -> None:
        raise NotImplementedError

    # --- status for the panel ---
    def status(self) -> dict[str, dict[str, Any]]:
        """group_id -> {is_on, paused, dimmer_position, displayed_brightness,
        manual_hold: {group: bool, lights: [entity_id]}, active_timeline_id,
        previous_keyframe_id, next_keyframe_id, previewing}."""
        raise NotImplementedError

    def async_subscribe_status(self, listener: Callable[[], None]) -> CALLBACK_TYPE:
        """Call listener whenever status() may have changed. Returns unsubscribe."""
        raise NotImplementedError
