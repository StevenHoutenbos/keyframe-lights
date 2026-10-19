"""Registers the sidebar panel and serves its JS bundle."""

from __future__ import annotations

from pathlib import Path

from homeassistant.components import frontend, panel_custom
from homeassistant.components.http import StaticPathConfig
from homeassistant.core import HomeAssistant, callback
from homeassistant.loader import async_get_integration

from .const import (
    DOMAIN,
    PANEL_COMPONENT_NAME,
    PANEL_ICON,
    PANEL_JS_FILENAME,
    PANEL_STATIC_URL,
    PANEL_TITLE,
    PANEL_URL_PATH,
)

FRONTEND_DIR = Path(__file__).parent / "frontend"
# HTTP routes cannot be removed, so the static path stays registered across reloads.
_STATIC_REGISTERED = f"{DOMAIN}_static_registered"


async def _cache_buster(hass: HomeAssistant) -> str:
    """The bundle's mtime, so browsers fetch a rebuilt bundle; the manifest version
    when the bundle is missing."""
    bundle = FRONTEND_DIR / PANEL_JS_FILENAME

    def _mtime() -> int | None:
        try:
            return int(bundle.stat().st_mtime)
        except OSError:
            return None

    if (mtime := await hass.async_add_executor_job(_mtime)) is not None:
        return str(mtime)
    integration = await async_get_integration(hass, DOMAIN)
    return str(integration.version or "0")


async def async_register_panel(hass: HomeAssistant) -> None:
    """Serve frontend/ and add the admin-only sidebar panel. Safe to call twice."""
    if not hass.data.get(_STATIC_REGISTERED):
        await hass.http.async_register_static_paths(
            [StaticPathConfig(PANEL_STATIC_URL, str(FRONTEND_DIR), cache_headers=False)]
        )
        hass.data[_STATIC_REGISTERED] = True

    if PANEL_URL_PATH in hass.data.get(frontend.DATA_PANELS, {}):
        return

    version = await _cache_buster(hass)
    await panel_custom.async_register_panel(
        hass,
        webcomponent_name=PANEL_COMPONENT_NAME,
        frontend_url_path=PANEL_URL_PATH,
        module_url=f"{PANEL_STATIC_URL}/{PANEL_JS_FILENAME}?v={version}",
        sidebar_title=PANEL_TITLE,
        sidebar_icon=PANEL_ICON,
        require_admin=True,
    )


@callback
def async_unregister_panel(hass: HomeAssistant) -> None:
    """Remove the sidebar panel (the static path stays; routes cannot be removed)."""
    frontend.async_remove_panel(hass, PANEL_URL_PATH, warn_if_unknown=False)
