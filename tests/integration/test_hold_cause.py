"""What caused a Manual Hold (#34): source resolution, ManualChangeRecord, status, the
Group Light attribute, persistence, the log line and keyframe_lights/hold/release."""

from __future__ import annotations

import logging
from datetime import timedelta
from typing import Any

import pytest
from homeassistant.core import Context, HomeAssistant
from homeassistant.setup import async_setup_component
from keyframe_helpers import GROUP_LIGHT, brightness_pct, make_group, setup_integration, stored
from pytest_homeassistant_custom_component.common import async_fire_time_changed

from custom_components.keyframe_lights import manual_change
from custom_components.keyframe_lights.const import STORAGE_KEY
from custom_components.keyframe_lights.engine.model import HoldPolicy

pytestmark = pytest.mark.usefixtures("panel_calls", "no_stagger", "noon")

DAY = {"on": True, "brightness": 80.0, "color_temp_kelvin": 4000, "rgb_color": None}


async def start(hass: HomeAssistant, config_entry, hass_storage, policy: HoldPolicy = HoldPolicy.HOLD_GROUP):
    hass_storage[STORAGE_KEY] = stored(make_group(hold_policy=policy))
    runtime = await setup_integration(hass, config_entry)
    await hass.services.async_call("light", "turn_on", {"entity_id": GROUP_LIGHT}, blocking=True)
    await hass.async_block_till_done()
    return runtime


async def settle(hass: HomeAssistant, freezer, seconds: float = 15) -> None:
    freezer.tick(timedelta(seconds=seconds))
    async_fire_time_changed(hass)
    await hass.async_block_till_done()


def status(runtime) -> dict[str, Any]:
    return runtime.status()["living"]


def cause(runtime) -> dict[str, Any]:
    record = status(runtime)["hold_cause"]
    assert record is not None
    return record


# --- source resolution --------------------------------------------------------


async def test_device_change_record(hass, config_entry, lights, hass_storage, noon, caplog) -> None:
    """A state written with a fresh Context and no user: from outside Home Assistant."""
    runtime = await start(hass, config_entry, hass_storage)
    await settle(hass, noon)
    caplog.set_level(logging.INFO, logger="custom_components.keyframe_lights")
    lights["light.a"].external(brightness=38)
    await hass.async_block_till_done()

    record = cause(runtime)
    context_id = hass.states.get("light.a").context.id
    summary = (
        "a changed outside Home Assistant (device or app) at 12:00:15 — expected 80 % · 4000 K, got 15 %"
    )
    assert record == {
        "entity_id": "light.a",
        "light_name": "a",
        "at": record["at"],
        "policy": "hold_group",
        "source": "device",
        "source_name": None,
        "source_entity_id": None,
        "service": None,
        "context_id": context_id,
        "expected": DAY,
        "observed": {"on": True, "brightness": 14.9, "color_temp_kelvin": 4000, "rgb_color": None},
        "in_flight": False,
        "summary": summary,
    }
    assert record["at"].startswith("2026-10-19T12:00:15")  # local time, with its offset
    assert status(runtime)["manual_changes"] == [record]
    assert status(runtime)["held_light_causes"] == {}
    assert hass.states.get(GROUP_LIGHT).attributes["manual_hold_cause"] == summary
    assert f"Keyframe Lights: Manual Change on Living room: {summary}" in caplog.text


async def test_user_change(hass, config_entry, lights, hass_storage, noon, hass_admin_user) -> None:
    runtime = await start(hass, config_entry, hass_storage)
    await settle(hass, noon)
    await hass.services.async_call(
        "light",
        "turn_on",
        {"entity_id": "light.a", "brightness": 38},
        blocking=True,
        context=Context(user_id=hass_admin_user.id),
    )
    await hass.async_block_till_done()
    record = cause(runtime)
    assert record["source"] == "user"
    assert record["source_name"] == hass_admin_user.name
    assert record["service"] == "light.turn_on"
    assert record["source_entity_id"] is None
    assert f"changed by {hass_admin_user.name} via light.turn_on at 12:00:15" in record["summary"]


async def test_user_via_parent_context(
    hass, config_entry, lights, hass_storage, noon, hass_admin_user
) -> None:
    """The user is found on a parent Context: something the user started that then
    changed the light with a Context of its own."""
    runtime = await start(hass, config_entry, hass_storage)
    await settle(hass, noon)

    async def dim(call) -> None:
        await hass.services.async_call(
            "light",
            "turn_on",
            {"entity_id": "light.a", "brightness": 38},
            blocking=True,
            context=Context(parent_id=call.context.id),
        )

    hass.services.async_register("keyframe_test", "dim", dim)
    await hass.services.async_call(
        "keyframe_test", "dim", blocking=True, context=Context(user_id=hass_admin_user.id)
    )
    await hass.async_block_till_done()
    record = cause(runtime)
    assert record["source"] == "user"
    assert record["source_name"] == hass_admin_user.name
    assert record["service"] == "light.turn_on"


async def test_automation_change(hass, config_entry, lights, hass_storage, noon) -> None:
    runtime = await start(hass, config_entry, hass_storage)
    await settle(hass, noon)
    assert await async_setup_component(
        hass,
        "automation",
        {
            "automation": {
                "alias": "Hue Dimmer Remote",
                "triggers": {"trigger": "event", "event_type": "dimmer_pressed"},
                "actions": {
                    "action": "light.turn_on",
                    "target": {"entity_id": "light.a"},
                    "data": {"brightness": 38},
                },
            }
        },
    )
    await hass.async_block_till_done()
    hass.bus.async_fire("dimmer_pressed")
    await hass.async_block_till_done(wait_background_tasks=True)
    await hass.async_block_till_done()  # the light's state_changed is dispatched after the run

    record = cause(runtime)
    assert record["source"] == "automation"
    assert record["source_name"] == "Hue Dimmer Remote"
    assert record["source_entity_id"] == "automation.hue_dimmer_remote"
    assert record["service"] == "light.turn_on"
    assert record["summary"] == (
        "a changed by automation 'Hue Dimmer Remote' at 12:00:15 — expected 80 % · 4000 K, got 15 %"
    )


async def test_script_change(hass, config_entry, lights, hass_storage, noon) -> None:
    runtime = await start(hass, config_entry, hass_storage)
    await settle(hass, noon)
    assert await async_setup_component(
        hass,
        "script",
        {
            "script": {
                "evening": {
                    "alias": "Evening",
                    "sequence": [
                        {
                            "action": "light.turn_on",
                            "target": {"entity_id": "light.a"},
                            "data": {"brightness": 38},
                        }
                    ],
                }
            }
        },
    )
    await hass.services.async_call("script", "evening", blocking=True)
    await hass.async_block_till_done()

    record = cause(runtime)
    assert record["source"] == "script"
    assert record["source_name"] == "Evening"
    assert record["source_entity_id"] == "script.evening"
    assert record["service"] == "script.evening"
    assert "changed by script 'Evening'" in record["summary"]


async def test_service_change(hass, config_entry, lights, hass_storage, noon) -> None:
    """A service call without a user, automation or script (e.g. an integration)."""
    runtime = await start(hass, config_entry, hass_storage)
    await settle(hass, noon)
    await hass.services.async_call(
        "light", "turn_on", {"entity_id": "light.a", "brightness": 38}, blocking=True
    )
    await hass.async_block_till_done()

    record = cause(runtime)
    assert record["source"] == "service"
    assert record["source_name"] == "light.turn_on"
    assert record["service"] == "light.turn_on"
    assert "changed by a light.turn_on service call at 12:00:15" in record["summary"]


async def test_own_commands_are_not_remembered(hass, config_entry, lights, hass_storage, noon) -> None:
    runtime = await start(hass, config_entry, hass_storage)
    _service, _data, context = lights["light.a"].calls[-1]
    assert context.id not in runtime.origins._origins


def test_origins_are_bounded(hass) -> None:
    origins = manual_change.ContextOrigins(hass)
    for _ in range(manual_change.MAX_ORIGINS + 50):
        origins._async_service(
            type("E", (), {"context": Context(), "data": {"domain": "light", "service": "x"}})()
        )
    assert len(origins._origins) == manual_change.MAX_ORIGINS


# --- policies, history ------------------------------------------------------------


async def test_hold_light_causes(hass, config_entry, lights, hass_storage, noon) -> None:
    runtime = await start(hass, config_entry, hass_storage, HoldPolicy.HOLD_LIGHT)
    await settle(hass, noon)
    lights["light.a"].external(brightness=38)
    await hass.async_block_till_done()
    await settle(hass, noon, 5)
    lights["light.b"].external(on=False)
    await hass.async_block_till_done()

    current = status(runtime)
    assert current["hold_cause"] is None
    assert set(current["held_light_causes"]) == {"light.a", "light.b"}
    b = current["held_light_causes"]["light.b"]
    assert b["policy"] == "hold_light"
    assert b["observed"]["on"] is False
    assert b["summary"].endswith("expected 80 % · 4000 K, got off")
    assert [r["entity_id"] for r in current["manual_changes"]] == ["light.b", "light.a"]
    # The most recently held light's cause.
    assert hass.states.get(GROUP_LIGHT).attributes["manual_hold_cause"] == b["summary"]


async def test_enforce_records_but_never_holds(hass, config_entry, lights, hass_storage, noon) -> None:
    runtime = await start(hass, config_entry, hass_storage, HoldPolicy.ENFORCE)
    for _ in range(manual_change.MAX_MANUAL_CHANGES + 2):
        await settle(hass, noon)
        lights["light.a"].external(brightness=38)
        await hass.async_block_till_done()
    current = status(runtime)
    assert current["hold_cause"] is None
    assert current["held_light_causes"] == {}
    changes = current["manual_changes"]
    assert len(changes) == manual_change.MAX_MANUAL_CHANGES
    assert all(r["policy"] == "enforce" for r in changes)
    assert changes[0]["at"] > changes[-1]["at"]  # newest first
    assert hass.states.get(GROUP_LIGHT).attributes["manual_hold_cause"] is None


async def test_in_flight_change(hass, config_entry, lights, hass_storage, noon) -> None:
    runtime = await start(hass, config_entry, hass_storage)
    await settle(hass, noon)
    await hass.services.async_call(
        "light", "turn_on", {"entity_id": GROUP_LIGHT, "brightness_pct": 50}, blocking=True
    )
    await hass.async_block_till_done()
    lights["light.a"].external(on=False)  # right after our command, still in flight
    await hass.async_block_till_done()
    assert cause(runtime)["in_flight"] is True


async def test_causes_cleared_on_release_history_kept(hass, config_entry, lights, hass_storage, noon) -> None:
    runtime = await start(hass, config_entry, hass_storage)
    await settle(hass, noon)
    lights["light.a"].external(brightness=38)
    await hass.async_block_till_done()
    assert status(runtime)["hold_cause"] is not None
    await hass.services.async_call("light", "turn_on", {"entity_id": GROUP_LIGHT}, blocking=True)
    await hass.async_block_till_done()
    current = status(runtime)
    assert current["hold_cause"] is None
    assert len(current["manual_changes"]) == 1
    assert hass.states.get(GROUP_LIGHT).attributes["manual_hold_cause"] is None


async def test_causes_survive_reload(hass, config_entry, lights, hass_storage, noon) -> None:
    runtime = await start(hass, config_entry, hass_storage)
    await settle(hass, noon)
    lights["light.a"].external(brightness=38)
    await hass.async_block_till_done()
    before = status(runtime)

    assert await hass.config_entries.async_reload(config_entry.entry_id)
    await hass.async_block_till_done()
    after = config_entry.runtime_data.status()["living"]
    assert after["manual_hold"] == {"group": True, "lights": []}
    assert after["hold_cause"] == before["hold_cause"]
    assert after["manual_changes"] == before["manual_changes"]
    assert hass.states.get(GROUP_LIGHT).attributes["manual_hold_cause"] == before["hold_cause"]["summary"]


# --- release ------------------------------------------------------------------------


async def test_release_group(hass, config_entry, lights, hass_storage, noon) -> None:
    runtime = await start(hass, config_entry, hass_storage)
    await settle(hass, noon)
    lights["light.a"].external(brightness=38)
    await hass.async_block_till_done()
    assert status(runtime)["manual_hold"]["group"] is True

    await runtime.async_release_hold("living")
    await hass.async_block_till_done()
    current = status(runtime)
    assert current["manual_hold"] == {"group": False, "lights": []}
    assert current["hold_cause"] is None
    assert brightness_pct(hass, "light.a") == 80  # the Timeline took control


async def test_release_single_light(hass, config_entry, lights, hass_storage, noon) -> None:
    runtime = await start(hass, config_entry, hass_storage, HoldPolicy.HOLD_LIGHT)
    await settle(hass, noon)
    lights["light.a"].external(brightness=38)
    lights["light.b"].external(brightness=38)
    await hass.async_block_till_done()
    assert status(runtime)["manual_hold"]["lights"] == ["light.a", "light.b"]

    await runtime.async_release_hold("living", "light.a")
    await hass.async_block_till_done()
    current = status(runtime)
    assert current["manual_hold"] == {"group": False, "lights": ["light.b"]}
    assert set(current["held_light_causes"]) == {"light.b"}
    assert brightness_pct(hass, "light.a") == 80
    assert brightness_pct(hass, "light.b") == 15  # still held
