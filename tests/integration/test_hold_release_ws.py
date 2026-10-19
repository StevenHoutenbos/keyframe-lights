"""keyframe_lights/hold/release over the real WebSocket API (#34)."""

from __future__ import annotations

from typing import Any

import pytest
from homeassistant.core import HomeAssistant
from homeassistant.setup import async_setup_component
from keyframe_helpers import brightness_pct
from pytest_homeassistant_custom_component.common import mock_component
from test_hold_cause import settle, start, status

from custom_components.keyframe_lights import panel
from custom_components.keyframe_lights.engine.model import HoldPolicy

pytestmark = pytest.mark.usefixtures("no_stagger", "noon")


@pytest.fixture
async def client(hass: HomeAssistant, hass_ws_client, monkeypatch: pytest.MonkeyPatch):
    """A WebSocket client against the real commands; no panel or frontend."""

    async def _register(_hass: HomeAssistant) -> None:
        return None

    monkeypatch.setattr(panel, "async_register_panel", _register)
    monkeypatch.setattr(panel, "async_unregister_panel", lambda _hass: None)
    for component in ("frontend", "panel_custom", "repairs"):
        mock_component(hass, component)
    assert await async_setup_component(hass, "http", {})
    return await hass_ws_client(hass)


async def test_release_over_websocket(hass, config_entry, lights, hass_storage, noon, client) -> None:
    runtime = await start(hass, config_entry, hass_storage, HoldPolicy.HOLD_LIGHT)
    await settle(hass, noon)
    lights["light.a"].external(brightness=38)
    await hass.async_block_till_done()

    async def call(**payload: Any) -> dict[str, Any]:
        await client.send_json_auto_id({"type": "keyframe_lights/hold/release", **payload})
        return await client.receive_json()

    assert (await call(group_id="nope"))["error"]["code"] == "not_found"
    assert (await call(group_id="living", entity_id="light.nope"))["error"]["code"] == "not_found"
    msg = await call(group_id="living", entity_id="light.a")
    assert msg["success"] and msg["result"] == {}
    await hass.async_block_till_done()
    assert status(runtime)["manual_hold"] == {"group": False, "lights": []}
    assert brightness_pct(hass, "light.a") == 80

    lights["light.b"].external(brightness=38)
    await hass.async_block_till_done()
    msg = await call(group_id="living")
    assert msg["success"]
    await hass.async_block_till_done()
    assert status(runtime)["manual_hold"] == {"group": False, "lights": []}
    assert brightness_pct(hass, "light.b") == 80
