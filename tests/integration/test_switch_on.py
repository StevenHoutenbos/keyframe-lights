"""A member light switched on from outside the Group Light (issue #42): its app, a Hue
group, a switch paired to it, an automation targeting the bulb."""

from __future__ import annotations

import logging
from dataclasses import replace
from datetime import timedelta

import pytest
from homeassistant.core import HomeAssistant
from homeassistant.setup import async_setup_component
from keyframe_helpers import GROUP_LIGHT, brightness_pct, make_group, setup_integration, stored
from pytest_homeassistant_custom_component.common import async_fire_time_changed

from custom_components.keyframe_lights import controller as controller_module
from custom_components.keyframe_lights.const import STORAGE_KEY
from custom_components.keyframe_lights.engine.model import HoldPolicy, LightGroup, LightSetting

pytestmark = pytest.mark.usefixtures("panel_calls", "no_stagger", "noon")


async def start(hass, config_entry, hass_storage, group: LightGroup | None = None, *, on: bool = False):
    """The integration with the group switched off through its Group Light (or on)."""
    hass_storage[STORAGE_KEY] = stored(group or make_group())
    runtime = await setup_integration(hass, config_entry)
    await hass.services.async_call("light", "turn_on", {"entity_id": GROUP_LIGHT}, blocking=True)
    await hass.async_block_till_done()
    if not on:
        await hass.services.async_call("light", "turn_off", {"entity_id": GROUP_LIGHT}, blocking=True)
        await hass.async_block_till_done()
    return runtime


async def settle(hass: HomeAssistant, freezer, seconds: float = 15) -> None:
    """Let the in-flight window of the last command pass."""
    freezer.tick(timedelta(seconds=seconds))
    async_fire_time_changed(hass)
    await hass.async_block_till_done()


def status(runtime) -> dict:
    return runtime.status()["living"]


def kelvin(hass: HomeAssistant, entity_id: str) -> int | None:
    return hass.states.get(entity_id).attributes.get("color_temp_kelvin")


def call_counts(lights) -> dict[str, int]:
    return {eid: len(light.calls) for eid, light in lights.items()}


def a_off_in_the_day_scene(policy: HoldPolicy) -> LightGroup:
    group = make_group(hold_policy=policy)
    day = group.scenes["day"]
    day = replace(day, lights={"light.a": LightSetting(on=False)})
    return replace(group, scenes={**group.scenes, "day": day})


async def test_switch_on_while_off_switches_the_group_on(
    hass, config_entry, lights, hass_storage, noon, caplog
) -> None:
    """Like switching the Group Light on: Dimmer Reset, every light at its Timeline
    target at once, no Manual Change."""
    caplog.set_level(logging.INFO, logger="custom_components.keyframe_lights")
    runtime = await start(hass, config_entry, hass_storage, on=True)
    await hass.services.async_call(
        "light", "turn_on", {"entity_id": GROUP_LIGHT, "brightness_pct": 40}, blocking=True
    )
    await hass.services.async_call("light", "turn_off", {"entity_id": GROUP_LIGHT}, blocking=True)
    await hass.async_block_till_done()
    assert status(runtime)["dimmer_position"] != 0
    await settle(hass, noon)
    counts = call_counts(lights)

    # The Hue app switches light.a on at the bulb's remembered state.
    lights["light.a"].external(brightness=255, kelvin=2700)
    await hass.async_block_till_done()

    assert hass.states.get(GROUP_LIGHT).state == "on"
    assert status(runtime)["is_on"] is True
    assert status(runtime)["dimmer_position"] == 0
    for eid in ("light.a", "light.b"):
        assert len(lights[eid].calls) == counts[eid] + 1
        service, data = lights[eid].last
        assert service == "turn_on"
        assert data["transition"] == 1.0
        assert brightness_pct(hass, eid) == 80
        assert kelvin(hass, eid) == 4000
    assert status(runtime)["manual_hold"] == {"group": False, "lights": []}
    assert status(runtime)["manual_changes"] == []
    assert (
        "Keyframe Lights: Living room switched on: a switched on outside Home Assistant (device or app)"
        in caplog.text
    )

    # The bulb's own reports while it moves to the target are not Manual Changes.
    lights["light.a"].external(brightness=round(90 * 2.55), kelvin=3000)
    await hass.async_block_till_done()
    await settle(hass, noon)
    lights["light.a"].external(brightness=204, kelvin=4000)
    await hass.async_block_till_done()
    assert status(runtime)["manual_hold"] == {"group": False, "lights": []}


async def test_hue_group_switching_on_takes_control_once(
    hass, config_entry, lights, hass_storage, noon
) -> None:
    """Several members switching on together (a Hue group) cause one take-control."""
    runtime = await start(hass, config_entry, hass_storage)
    await settle(hass, noon)
    counts = call_counts(lights)

    lights["light.a"].external(brightness=255, kelvin=2700)
    lights["light.b"].external(brightness=255, kelvin=2700)
    await hass.async_block_till_done()

    assert status(runtime)["is_on"] is True
    assert call_counts(lights) == {eid: count + 1 for eid, count in counts.items()}
    assert brightness_pct(hass, "light.a") == 80
    assert brightness_pct(hass, "light.b") == 80
    assert status(runtime)["manual_hold"] == {"group": False, "lights": []}


async def test_switch_on_by_an_automation(hass, config_entry, lights, hass_storage, noon, caplog) -> None:
    caplog.set_level(logging.INFO, logger="custom_components.keyframe_lights")
    runtime = await start(hass, config_entry, hass_storage)
    await settle(hass, noon)
    assert await async_setup_component(
        hass,
        "automation",
        {
            "automation": {
                "alias": "Hallway motion",
                "triggers": {"trigger": "event", "event_type": "motion"},
                "actions": {
                    "action": "light.turn_on",
                    "target": {"entity_id": "light.a"},
                    "data": {"brightness": 38},
                },
            }
        },
    )
    await hass.async_block_till_done()
    hass.bus.async_fire("motion")
    await hass.async_block_till_done(wait_background_tasks=True)
    await hass.async_block_till_done()

    assert status(runtime)["is_on"] is True
    assert brightness_pct(hass, "light.a") == 80
    assert brightness_pct(hass, "light.b") == 80
    assert (
        "Keyframe Lights: Living room switched on: a switched on by automation 'Hallway motion'"
        in caplog.text
    )


@pytest.mark.real_confirm
async def test_switch_on_while_on_sends_the_target(hass, config_entry, lights, hass_storage, noon) -> None:
    """Group on, the light's target is on: it gets its target at once, no Manual Change
    (here: switched off and on again in the Hue app before the off was confirmed)."""
    runtime = await start(hass, config_entry, hass_storage, on=True)
    await settle(hass, noon)
    lights["light.a"].external(on=False)
    await hass.async_block_till_done()
    counts = call_counts(lights)

    lights["light.a"].external(brightness=255, kelvin=2700)
    await hass.async_block_till_done()

    assert call_counts(lights) == {"light.a": counts["light.a"] + 1, "light.b": counts["light.b"]}
    service, data = lights["light.a"].last
    assert service == "turn_on"
    assert data["transition"] == 1.0
    assert brightness_pct(hass, "light.a") == 80
    assert kelvin(hass, "light.a") == 4000
    await settle(hass, noon, controller_module.CONFIRM_S + 1)
    assert status(runtime)["manual_hold"] == {"group": False, "lights": []}
    assert status(runtime)["manual_changes"] == []


@pytest.mark.parametrize(
    ("policy", "manual_hold", "a_state"),
    [
        (HoldPolicy.HOLD_GROUP, {"group": True, "lights": []}, "on"),
        (HoldPolicy.HOLD_LIGHT, {"group": False, "lights": ["light.a"]}, "on"),
        (HoldPolicy.ENFORCE, {"group": False, "lights": []}, "off"),
    ],
)
async def test_switch_on_against_the_timeline_is_a_manual_change(
    hass, config_entry, lights, hass_storage, noon, policy, manual_hold, a_state
) -> None:
    """Group on, the light's target is off: a Manual Change, handled by the Hold Policy."""
    runtime = await start(hass, config_entry, hass_storage, a_off_in_the_day_scene(policy), on=True)
    assert hass.states.get("light.a").state == "off"
    await settle(hass, noon)

    lights["light.a"].external(brightness=255)
    await hass.async_block_till_done()

    assert status(runtime)["manual_hold"] == manual_hold
    assert hass.states.get("light.a").state == a_state
    assert [record["entity_id"] for record in status(runtime)["manual_changes"]] == ["light.a"]


async def test_late_on_report_after_our_turn_off_is_ignored(
    hass, config_entry, lights, hass_storage, noon
) -> None:
    """A stale report from the bridge right after the Group Light switched the group off
    must never switch it back on."""
    runtime = await start(hass, config_entry, hass_storage)
    counts = call_counts(lights)

    lights["light.a"].external(brightness=204, kelvin=4000)  # still in our turn_off's window
    await hass.async_block_till_done()

    assert hass.states.get(GROUP_LIGHT).state == "off"
    assert status(runtime)["is_on"] is False
    assert call_counts(lights) == counts


async def test_switch_on_while_paused_is_ignored(hass, config_entry, lights, hass_storage, noon) -> None:
    runtime = await start(hass, config_entry, hass_storage)
    await runtime.controllers["living"].async_set_paused(True)
    await settle(hass, noon)
    counts = call_counts(lights)

    lights["light.a"].external(brightness=255)
    await hass.async_block_till_done()

    assert status(runtime)["is_on"] is False
    assert call_counts(lights) == counts
    assert brightness_pct(hass, "light.a") == 100


async def test_switch_on_while_previewing_is_ignored(hass, config_entry, lights, hass_storage, noon) -> None:
    runtime = await start(hass, config_entry, hass_storage)
    controller = runtime.controllers["living"]
    await settle(hass, noon)
    controller.async_begin_preview()
    counts = call_counts(lights)

    lights["light.a"].external(brightness=255)
    await hass.async_block_till_done()
    assert status(runtime)["is_on"] is False

    await controller.async_end_preview()
    await hass.async_block_till_done()
    assert status(runtime)["is_on"] is False
    assert call_counts(lights) == counts


@pytest.mark.parametrize(
    ("policy", "manual_hold"),
    [
        (HoldPolicy.HOLD_GROUP, {"group": True, "lights": []}),
        (HoldPolicy.HOLD_LIGHT, {"group": False, "lights": ["light.a"]}),
    ],
)
async def test_switch_on_ends_the_manual_hold(
    hass, config_entry, lights, hass_storage, noon, policy, manual_hold
) -> None:
    """Switched off in the Hue app (a Manual Change: held), then on again there: the
    hold ends and the lights are back on the Timeline at once."""
    runtime = await start(hass, config_entry, hass_storage, make_group(hold_policy=policy), on=True)
    await settle(hass, noon)
    lights["light.a"].external(on=False)
    await hass.async_block_till_done()
    assert status(runtime)["manual_hold"] == manual_hold
    await settle(hass, noon)

    lights["light.a"].external(brightness=255, kelvin=2700)
    await hass.async_block_till_done()

    assert status(runtime)["manual_hold"] == {"group": False, "lights": []}
    assert status(runtime)["hold_cause"] is None
    assert brightness_pct(hass, "light.a") == 80
    assert kelvin(hass, "light.a") == 4000
    await settle(hass, noon, controller_module.CONFIRM_S + 1)
    assert status(runtime)["manual_hold"] == {"group": False, "lights": []}


async def test_switch_on_against_the_timeline_keeps_the_hold(
    hass, config_entry, lights, hass_storage, noon
) -> None:
    """Held, and the light switched on is off on the Timeline: the hold stays."""
    group = a_off_in_the_day_scene(HoldPolicy.HOLD_GROUP)
    runtime = await start(hass, config_entry, hass_storage, group, on=True)
    await settle(hass, noon)
    lights["light.b"].external(brightness=40)
    await hass.async_block_till_done()
    assert status(runtime)["manual_hold"]["group"] is True
    await settle(hass, noon)

    lights["light.a"].external(brightness=255)
    await hass.async_block_till_done()

    assert status(runtime)["manual_hold"]["group"] is True
    assert hass.states.get("light.a").state == "on"


# --- switched off from outside -------------------------------------------------------


async def test_all_switched_off_switches_the_group_off(
    hass, config_entry, lights, hass_storage, noon, caplog
) -> None:
    """The Hue app (or a Hue group) switches the whole room off: the Light Group is off,
    no Manual Change, nothing sent; switching a light on later brings the Timeline back."""
    caplog.set_level(logging.INFO, logger="custom_components.keyframe_lights")
    runtime = await start(hass, config_entry, hass_storage, on=True)
    await settle(hass, noon)
    counts = call_counts(lights)

    lights["light.a"].external(on=False)
    lights["light.b"].external(on=False)
    await hass.async_block_till_done()

    assert status(runtime)["is_on"] is False
    assert status(runtime)["manual_hold"] == {"group": False, "lights": []}
    assert hass.states.get(GROUP_LIGHT).state == "off"
    assert call_counts(lights) == counts
    assert "Keyframe Lights: Living room switched off" in caplog.text

    await settle(hass, noon)
    lights["light.b"].external(brightness=255, kelvin=2700)
    await hass.async_block_till_done()
    assert status(runtime)["is_on"] is True
    assert brightness_pct(hass, "light.a") == 80
    assert brightness_pct(hass, "light.b") == 80


@pytest.mark.real_confirm
async def test_hue_group_switching_off_leaves_no_manual_change(
    hass, config_entry, lights, hass_storage, noon
) -> None:
    """The first member's off report awaits confirmation; once all are off the group is
    off and that pending report is dropped."""
    runtime = await start(hass, config_entry, hass_storage, on=True)
    await settle(hass, noon)
    lights["light.a"].external(on=False)
    await hass.async_block_till_done()
    lights["light.b"].external(on=False)
    await hass.async_block_till_done()
    await settle(hass, noon, controller_module.CONFIRM_S + 1)
    assert status(runtime)["is_on"] is False
    assert status(runtime)["manual_hold"] == {"group": False, "lights": []}
    assert status(runtime)["manual_changes"] == []


async def test_one_light_switched_off_is_still_a_manual_change(
    hass, config_entry, lights, hass_storage, noon
) -> None:
    runtime = await start(hass, config_entry, hass_storage, on=True)
    await settle(hass, noon)
    lights["light.a"].external(on=False)
    await hass.async_block_till_done()
    assert status(runtime)["is_on"] is True
    assert status(runtime)["manual_hold"]["group"] is True


async def test_all_switched_off_ends_a_manual_hold(hass, config_entry, lights, hass_storage, noon) -> None:
    runtime = await start(hass, config_entry, hass_storage, on=True)
    await settle(hass, noon)
    lights["light.a"].external(brightness=40)
    await hass.async_block_till_done()
    assert status(runtime)["manual_hold"]["group"] is True
    lights["light.a"].external(on=False)
    lights["light.b"].external(on=False)
    await hass.async_block_till_done()
    assert status(runtime)["is_on"] is False
    assert status(runtime)["manual_hold"] == {"group": False, "lights": []}
    assert status(runtime)["hold_cause"] is None


async def test_late_off_report_while_in_flight_is_ignored(hass, config_entry, lights, hass_storage, noon) -> None:
    """Right after we sent targets (in flight), an off report from the bridge must not
    switch the group off."""
    runtime = await start(hass, config_entry, hass_storage, on=True)
    lights["light.a"].external(on=False)
    lights["light.b"].external(on=False)
    await hass.async_block_till_done()
    assert status(runtime)["is_on"] is True
