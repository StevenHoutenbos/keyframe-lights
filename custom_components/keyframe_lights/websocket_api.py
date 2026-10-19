"""WebSocket commands for the sidebar panel. See docs/plan.md for the contract."""

from __future__ import annotations

from homeassistant.core import HomeAssistant, callback


@callback
def async_register_commands(hass: HomeAssistant) -> None:
    raise NotImplementedError
