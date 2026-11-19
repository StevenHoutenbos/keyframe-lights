"""Sidebar panel registration and the static bundle path."""

from __future__ import annotations

import json
import os
from pathlib import Path

import pytest
from homeassistant.components.frontend import DATA_EXTRA_MODULE_URL, DATA_PANELS, UrlManager
from homeassistant.core import HomeAssistant
from homeassistant.setup import async_setup_component

from custom_components.keyframe_lights import panel
from custom_components.keyframe_lights.const import (
    CARD_JS_FILENAME,
    PANEL_COMPONENT_NAME,
    PANEL_ICON,
    PANEL_JS_FILENAME,
    PANEL_STATIC_URL,
    PANEL_TITLE,
    PANEL_URL_PATH,
)

BUNDLE = "customElements.define('keyframe-lights-panel', class extends HTMLElement {});"


@pytest.fixture
async def http(hass: HomeAssistant) -> None:
    assert await async_setup_component(hass, "http", {})
    hass.data[DATA_EXTRA_MODULE_URL] = UrlManager(lambda *_: None, [])  # as the frontend component sets it up


@pytest.fixture
def bundle_dir(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> Path:
    (tmp_path / PANEL_JS_FILENAME).write_text(BUNDLE)
    os.utime(tmp_path / PANEL_JS_FILENAME, (1_700_000_000, 1_700_000_000))
    (tmp_path / CARD_JS_FILENAME).write_text(
        "customElements.define('keyframe-lights-card', class extends HTMLElement {});"
    )
    os.utime(tmp_path / CARD_JS_FILENAME, (1_700_000_100, 1_700_000_100))
    monkeypatch.setattr(panel, "FRONTEND_DIR", tmp_path)
    return tmp_path


async def test_register_panel(hass: HomeAssistant, http, bundle_dir: Path) -> None:
    await panel.async_register_panel(hass)

    registered = hass.data[DATA_PANELS][PANEL_URL_PATH].to_response()
    assert registered["component_name"] == "custom"
    assert registered["url_path"] == PANEL_URL_PATH
    assert registered["title"] == PANEL_TITLE
    assert registered["icon"] == PANEL_ICON
    assert registered["require_admin"] is True
    assert registered["config"]["_panel_custom"] == {
        "name": PANEL_COMPONENT_NAME,
        "embed_iframe": False,
        "trust_external": False,
        "module_url": f"{PANEL_STATIC_URL}/{PANEL_JS_FILENAME}?v=1700000000",
    }


async def test_serves_bundle(hass: HomeAssistant, http, bundle_dir: Path, hass_client) -> None:
    await panel.async_register_panel(hass)
    client = await hass_client()
    resp = await client.get(f"{PANEL_STATIC_URL}/{PANEL_JS_FILENAME}")
    assert resp.status == 200
    assert await resp.text() == BUNDLE
    assert "max-age" not in resp.headers.get("Cache-Control", "")


async def test_register_twice_and_reload(hass: HomeAssistant, http, bundle_dir: Path) -> None:
    await panel.async_register_panel(hass)
    await panel.async_register_panel(hass)  # no duplicate route / panel errors
    assert PANEL_URL_PATH in hass.data[DATA_PANELS]

    panel.async_unregister_panel(hass)
    assert PANEL_URL_PATH not in hass.data[DATA_PANELS]
    panel.async_unregister_panel(hass)  # already gone: no error

    # Reloading the config entry registers again; the static route is kept.
    await panel.async_register_panel(hass)
    assert PANEL_URL_PATH in hass.data[DATA_PANELS]


async def test_version_falls_back_to_manifest(
    hass: HomeAssistant, http, tmp_path: Path, monkeypatch: pytest.MonkeyPatch, enable_custom_integrations
) -> None:
    monkeypatch.setattr(panel, "FRONTEND_DIR", tmp_path)  # no bundle built
    await panel.async_register_panel(hass)
    module_url = hass.data[DATA_PANELS][PANEL_URL_PATH].config["_panel_custom"]["module_url"]
    version = json.loads((Path(panel.__file__).parent / "manifest.json").read_text())["version"]
    assert module_url == f"{PANEL_STATIC_URL}/{PANEL_JS_FILENAME}?v={version}"


async def test_card_is_loaded_on_every_page(hass: HomeAssistant, http, bundle_dir: Path, hass_client) -> None:
    card_url = f"{PANEL_STATIC_URL}/{CARD_JS_FILENAME}?v=1700000100"

    await panel.async_register_panel(hass)
    await panel.async_register_panel(hass)
    assert hass.data[DATA_EXTRA_MODULE_URL].urls == {card_url}

    client = await hass_client()
    resp = await client.get(f"{PANEL_STATIC_URL}/{CARD_JS_FILENAME}")
    assert resp.status == 200
    assert "keyframe-lights-card" in await resp.text()

    panel.async_unregister_panel(hass)
    assert hass.data[DATA_EXTRA_MODULE_URL].urls == frozenset()
    panel.async_unregister_panel(hass)  # already gone: no error
