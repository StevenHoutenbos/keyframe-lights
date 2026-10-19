"""Registers the sidebar panel and serves its JS bundle."""

from __future__ import annotations

from homeassistant.core import HomeAssistant


async def async_register_panel(hass: HomeAssistant) -> None:
    raise NotImplementedError


def async_unregister_panel(hass: HomeAssistant) -> None:
    raise NotImplementedError
