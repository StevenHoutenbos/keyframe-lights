"""Keyframe Lights: drive Light Groups through the day with keyframes."""

from __future__ import annotations

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant

from . import panel, websocket_api
from .const import DOMAIN, PLATFORMS
from .runtime import KeyframeLightsRuntime

type KeyframeLightsConfigEntry = ConfigEntry[KeyframeLightsRuntime]


async def async_setup_entry(hass: HomeAssistant, entry: KeyframeLightsConfigEntry) -> bool:
    runtime = KeyframeLightsRuntime(hass, entry)
    await runtime.async_load()
    entry.runtime_data = runtime
    hass.data[DOMAIN] = runtime

    websocket_api.async_register_commands(hass)
    await panel.async_register_panel(hass)

    # Entities restore on/off, Dimmer Level, Manual Hold and Timeline Pause into the
    # controllers before the update loops start.
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    await runtime.async_start()
    return True


async def async_unload_entry(hass: HomeAssistant, entry: KeyframeLightsConfigEntry) -> bool:
    runtime = entry.runtime_data
    await runtime.async_stop()
    unload_ok = await hass.config_entries.async_unload_platforms(entry, PLATFORMS)
    if unload_ok:
        panel.async_unregister_panel(hass)
        if hass.data.get(DOMAIN) is runtime:
            hass.data.pop(DOMAIN)
    else:
        await runtime.async_start()
    return unload_ok


async def async_remove_entry(hass: HomeAssistant, entry: KeyframeLightsConfigEntry) -> None:
    """Removing the integration deletes its stored Light Groups."""
    runtime = KeyframeLightsRuntime(hass, entry)
    await runtime.async_remove_store()
