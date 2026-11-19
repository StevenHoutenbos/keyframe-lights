"""keyframe_lights/timeline/select over the real WebSocket API (#12)."""

from __future__ import annotations

from typing import Any

import pytest
from homeassistant.core import HomeAssistant
from homeassistant.setup import async_setup_component
from pytest_homeassistant_custom_component.common import mock_component
from test_timeline_selection import start, status

from custom_components.keyframe_lights import panel

pytestmark = pytest.mark.usefixtures("no_stagger", "noon")


@pytest.fixture
async def client(hass: HomeAssistant, hass_ws_client, monkeypatch: pytest.MonkeyPatch):
    async def _register(_hass: HomeAssistant) -> None:
        return None

    monkeypatch.setattr(panel, "async_register_panel", _register)
    monkeypatch.setattr(panel, "async_unregister_panel", lambda _hass: None)
    for component in ("frontend", "panel_custom", "repairs"):
        mock_component(hass, component)
    assert await async_setup_component(hass, "http", {})
    return await hass_ws_client(hass)


async def test_select_over_websocket(hass, config_entry, lights, hass_storage, client) -> None:
    runtime = await start(hass, config_entry, hass_storage)

    async def call(**payload: Any) -> dict[str, Any]:
        await client.send_json_auto_id({"type": "keyframe_lights/timeline/select", **payload})
        return await client.receive_json()

    assert (await call(group_id="nope", timeline_id=None))["error"]["code"] == "not_found"
    assert (await call(group_id="living", timeline_id="party"))["error"]["code"] == "not_found"
    msg = await call(group_id="living", timeline_id="standby")
    assert msg["success"] and msg["result"] == {}
    await hass.async_block_till_done()
    assert status(runtime)["selected_timeline_id"] == "standby"
    msg = await call(group_id="living", timeline_id=None)
    assert msg["success"]
    await hass.async_block_till_done()
    assert status(runtime)["selected_timeline_id"] is None
