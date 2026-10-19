"""Config flow, setup/unload, entities following saved groups, persistence."""

from __future__ import annotations

from dataclasses import replace

import pytest
from homeassistant import config_entries
from homeassistant.config_entries import ConfigEntryState
from homeassistant.const import STATE_OFF, STATE_ON
from homeassistant.core import HomeAssistant, State
from homeassistant.data_entry_flow import FlowResultType
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er
from keyframe_helpers import GROUP_LIGHT, PAUSE_SWITCH, make_group, setup_integration, stored
from pytest_homeassistant_custom_component.common import mock_restore_cache_with_extra_data

from custom_components.keyframe_lights.const import DOMAIN, STORAGE_KEY
from custom_components.keyframe_lights.engine.model import Config, HoldPolicy, LightSetting, Scene

pytestmark = pytest.mark.usefixtures("panel_calls", "no_stagger", "noon")


async def test_config_flow_single_instance(hass: HomeAssistant) -> None:
    result = await hass.config_entries.flow.async_init(DOMAIN, context={"source": config_entries.SOURCE_USER})
    assert result["type"] is FlowResultType.FORM
    result = await hass.config_entries.flow.async_configure(result["flow_id"], {})
    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert result["title"] == "Keyframe Lights"
    await hass.async_block_till_done()

    result = await hass.config_entries.flow.async_init(DOMAIN, context={"source": config_entries.SOURCE_USER})
    assert result["type"] is FlowResultType.ABORT
    assert result["reason"] == "single_instance_allowed"


async def test_setup_and_unload(hass: HomeAssistant, config_entry, lights, hass_storage, panel_calls) -> None:
    hass_storage[STORAGE_KEY] = stored(make_group())
    runtime = await setup_integration(hass, config_entry)

    assert config_entry.state is ConfigEntryState.LOADED
    assert hass.data[DOMAIN] is runtime
    assert panel_calls.registered == 1
    assert panel_calls.ws_registered == 1
    assert set(runtime.config.groups) == {"living"}
    assert hass.states.get(GROUP_LIGHT).state == STATE_OFF  # its lights were off
    assert hass.states.get(PAUSE_SWITCH).state == STATE_ON  # Timeline running

    registry = er.async_get(hass)
    assert registry.async_get(GROUP_LIGHT).unique_id == "living"
    assert registry.async_get(PAUSE_SWITCH).unique_id == "living_timeline"

    assert await hass.config_entries.async_unload(config_entry.entry_id)
    await hass.async_block_till_done()
    assert config_entry.state is ConfigEntryState.NOT_LOADED
    assert panel_calls.unregistered == 1
    assert DOMAIN not in hass.data


async def test_saving_and_deleting_groups_adds_and_removes_entities(
    hass: HomeAssistant, config_entry, lights, hass_storage
) -> None:
    runtime = await setup_integration(hass, config_entry)
    assert hass.states.get(GROUP_LIGHT) is None

    issues = await runtime.async_save_group(make_group())
    await hass.async_block_till_done()
    assert [i for i in issues if i.severity == "error"] == []
    assert hass.states.get(GROUP_LIGHT) is not None
    assert hass.states.get(PAUSE_SWITCH) is not None
    assert Config.from_dict(hass_storage[STORAGE_KEY]["data"]).groups["living"] == make_group()

    # Saving again updates in place (and renames the device).
    await runtime.async_save_group(replace(make_group(), name="Lounge"))
    await hass.async_block_till_done()
    assert hass.states.get(GROUP_LIGHT).attributes["friendly_name"] == "Lounge"
    assert len(hass.states.async_entity_ids("light")) == 3

    await runtime.async_delete_group("living")
    await hass.async_block_till_done()
    assert hass.states.get(GROUP_LIGHT) is None
    assert hass.states.get(PAUSE_SWITCH) is None
    assert er.async_get(hass).async_get(GROUP_LIGHT) is None
    assert dr.async_get(hass).async_get_device(identifiers={(DOMAIN, "living")}) is None
    assert hass_storage[STORAGE_KEY]["data"]["groups"] == {}
    assert runtime.status() == {}


async def test_group_device_lookup_avoids_deprecated_api(
    hass: HomeAssistant, config_entry, lights, monkeypatch
) -> None:
    """Regression: HA 2026.10 reports async_get_device and async_update_device(
    remove_config_entry_id=...) as deprecated (breaking in 2027.8). Use the per-entry
    lookup when HA has it, and remove (not detach) a deleted group's device."""
    runtime = await setup_integration(hass, config_entry)
    await runtime.async_save_group(make_group())
    await hass.async_block_till_done()
    registry = dr.async_get(hass)
    device = next(iter(dr.async_entries_for_config_entry(registry, config_entry.entry_id)))

    calls = []

    def by_identifier(identifier, config_entry_id):
        calls.append((identifier, config_entry_id))
        return device

    def deprecated(*args, **kwargs):
        raise AssertionError("deprecated device registry API used")

    monkeypatch.setattr(registry, "async_get_device_by_identifier", by_identifier, raising=False)
    monkeypatch.setattr(registry, "async_get_device", deprecated)
    real_update = registry.async_update_device

    def update(device_id, **kwargs):
        assert "remove_config_entry_id" not in kwargs, "deprecated device detach used"
        return real_update(device_id, **kwargs)

    monkeypatch.setattr(registry, "async_update_device", update)

    await runtime.async_save_group(replace(make_group(), name="Lounge"))
    await runtime.async_delete_group("living")
    await hass.async_block_till_done()
    assert calls == [((DOMAIN, "living"), config_entry.entry_id)] * 2
    assert registry.async_get(device.id) is None


async def test_invalid_group_is_not_saved(hass: HomeAssistant, config_entry, lights) -> None:
    runtime = await setup_integration(hass, config_entry)
    group = make_group()
    broken = replace(group, timelines={"all": replace(group.timelines["all"], weekdays=frozenset({0}))})
    issues = await runtime.async_save_group(broken)
    assert any(i.code == "weekday_gap" and i.severity == "error" for i in issues)
    assert runtime.config.groups == {}
    await hass.async_block_till_done()
    assert hass.states.get(GROUP_LIGHT) is None


async def test_light_in_two_groups_is_rejected(hass: HomeAssistant, config_entry, lights) -> None:
    runtime = await setup_integration(hass, config_entry)
    await runtime.async_save_group(make_group())
    other = make_group(group_id="kitchen", name="Kitchen", lights=("light.b",))
    issues = runtime.validate_group(other)
    assert [i.code for i in issues if i.severity == "error"] == ["light_in_two_groups"]
    assert all(i.group_id == "kitchen" for i in issues)


async def test_capabilities(hass: HomeAssistant, config_entry, lights) -> None:
    runtime = await setup_integration(hass, config_entry)
    caps = runtime.capabilities("light.a")
    assert (caps.brightness, caps.color_temp, caps.color) == (True, True, False)
    assert (caps.min_kelvin, caps.max_kelvin) == (2000, 6500)
    assert runtime.capabilities("light.missing").brightness is True
    assert runtime.location.time_zone == hass.config.time_zone


async def test_state_survives_reload(hass: HomeAssistant, config_entry, lights, hass_storage) -> None:
    hass_storage[STORAGE_KEY] = stored(make_group(hold_policy=HoldPolicy.HOLD_LIGHT))
    runtime = await setup_integration(hass, config_entry)
    await hass.services.async_call("light", "turn_on", {"entity_id": GROUP_LIGHT, "brightness": 102}, blocking=True)
    await hass.services.async_call("switch", "turn_off", {"entity_id": PAUSE_SWITCH}, blocking=True)
    await hass.async_block_till_done()
    before = runtime.status()["living"]
    assert before["is_on"] and before["paused"]
    assert before["dimmer_position"] == pytest.approx(-0.5)

    assert await hass.config_entries.async_reload(config_entry.entry_id)
    await hass.async_block_till_done()
    after = config_entry.runtime_data.status()["living"]
    assert config_entry.runtime_data is not runtime
    assert after["is_on"] is True
    assert after["paused"] is True
    assert after["dimmer_position"] == pytest.approx(-0.5)
    assert hass.states.get(PAUSE_SWITCH).state == STATE_OFF
    assert hass.states.get(GROUP_LIGHT).state == STATE_ON


async def test_state_restored_after_restart(hass: HomeAssistant, config_entry, lights, hass_storage) -> None:
    hass_storage[STORAGE_KEY] = stored(make_group())
    mock_restore_cache_with_extra_data(
        hass,
        [
            (
                State(GROUP_LIGHT, STATE_ON),
                {
                    "is_on": True,
                    "dimmer_position": -0.25,
                    "held_group": False,
                    "held_lights": ["light.b"],
                    "last_auto_on": None,
                    "last_arrival": None,
                },
            ),
            (State(PAUSE_SWITCH, STATE_ON), {}),
        ],
    )
    runtime = await setup_integration(hass, config_entry)
    status = runtime.status()["living"]
    assert status["is_on"] is True
    assert status["dimmer_position"] == pytest.approx(-0.25)
    assert status["manual_hold"] == {"group": False, "lights": ["light.b"]}
    # The loop started with the restored state: light.a driven at 80 % * 0.75, light.b held.
    assert lights["light.a"].last[1]["brightness"] == round(60 * 255 / 100)
    assert lights["light.b"].calls == []


async def test_scene_capability_warnings_do_not_block_saving(hass: HomeAssistant, config_entry, lights) -> None:
    runtime = await setup_integration(hass, config_entry)
    group = make_group()
    group = replace(
        group,
        scenes={
            **group.scenes,
            "day": Scene(id="day", name="Day", default=LightSetting(on=True, brightness=80, rgb_color=(255, 0, 0))),
        },
    )
    issues = await runtime.async_save_group(group)
    assert issues and all(i.severity == "warning" and i.group_id == "living" for i in issues)
    assert "living" in runtime.config.groups
