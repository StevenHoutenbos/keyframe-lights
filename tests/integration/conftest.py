"""Fixtures for the Home Assistant layer, using pytest-homeassistant-custom-component.

Never touches a real Home Assistant instance: every test gets a throw-away `hass`.
"""

from __future__ import annotations

import sys
from dataclasses import dataclass
from pathlib import Path

import pytest

# `custom_components` lives at the repo root; make it importable for plain `pytest`.
_REPO_ROOT = str(Path(__file__).resolve().parents[2])
if _REPO_ROOT not in sys.path:
    sys.path.insert(0, _REPO_ROOT)

from homeassistant.core import HomeAssistant
from homeassistant.setup import async_setup_component
from pytest_homeassistant_custom_component.common import (
    MockConfigEntry,
    mock_component,
    setup_test_component_platform,
)

from custom_components.keyframe_lights import controller as controller_module
from custom_components.keyframe_lights import panel, websocket_api
from custom_components.keyframe_lights.const import DOMAIN

sys.path.insert(0, str(Path(__file__).parent))
from keyframe_helpers import FakeLight, local


@pytest.fixture(autouse=True)
def auto_enable_custom_integrations(enable_custom_integrations):
    """Let Home Assistant load custom_components/keyframe_lights in every test."""
    return


@pytest.fixture(autouse=True)
def instant_confirm(request: pytest.FixtureRequest, monkeypatch: pytest.MonkeyPatch) -> None:
    """Confirm deviating state reports on the next loop iteration instead of after
    CONFIRM_S, so tests of what a Manual Change does needn't move the clock. Tests of
    the confirmation itself use @pytest.mark.real_confirm."""
    if request.node.get_closest_marker("real_confirm") is not None:
        return

    def call_soon(hass: HomeAssistant, _delay: float, action):
        async def run() -> None:
            action(None)

        task = hass.async_create_task(run(), eager_start=False)  # awaited by async_block_till_done
        return task.cancel

    monkeypatch.setattr(controller_module, "async_call_later", call_soon)


def pytest_configure(config: pytest.Config) -> None:
    config.addinivalue_line("markers", "real_confirm: keep the controller's real CONFIRM_S delay")


@dataclass
class PanelCalls:
    registered: int = 0
    unregistered: int = 0
    ws_registered: int = 0


@pytest.fixture
def panel_calls(hass: HomeAssistant, monkeypatch: pytest.MonkeyPatch) -> PanelCalls:
    """For runtime/entity tests: the panel and WebSocket API (tested in test_panel*,
    test_websocket*) are replaced by counters and their HA dependencies marked loaded,
    so no HTTP server or frontend is needed."""
    calls = PanelCalls()

    async def _register(_hass: HomeAssistant) -> None:
        calls.registered += 1

    def _unregister(_hass: HomeAssistant) -> None:
        calls.unregistered += 1

    def _ws(_hass: HomeAssistant) -> None:
        calls.ws_registered += 1

    monkeypatch.setattr(panel, "async_register_panel", _register)
    monkeypatch.setattr(panel, "async_unregister_panel", _unregister)
    monkeypatch.setattr(websocket_api, "async_register_commands", _ws)
    for component in ("http", "frontend", "panel_custom", "repairs"):
        mock_component(hass, component)
    return calls


@pytest.fixture
def no_stagger(monkeypatch: pytest.MonkeyPatch) -> None:
    """Send staggered updates without real-time sleeps."""
    monkeypatch.setattr(controller_module, "STAGGER_WINDOW_S", 0.0)


@pytest.fixture
def noon(freezer):
    """Monday 12:00 local: the Timeline holds the Day scene."""
    freezer.move_to(local(12))
    return freezer


@pytest.fixture
async def lights(hass: HomeAssistant) -> dict[str, FakeLight]:
    """light.a and light.b (colour temperature bulbs), set up through HA's light component."""
    entities = [FakeLight("a"), FakeLight("b")]
    setup_test_component_platform(hass, "light", entities)
    assert await async_setup_component(hass, "light", {"light": {"platform": "test"}})
    await hass.async_block_till_done()
    return {entity.entity_id: entity for entity in entities}


@pytest.fixture
def config_entry(hass: HomeAssistant) -> MockConfigEntry:
    entry = MockConfigEntry(domain=DOMAIN, title="Keyframe Lights", data={})
    entry.add_to_hass(hass)
    return entry
