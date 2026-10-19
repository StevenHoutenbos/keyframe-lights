"""Manual Change detection, the three Hold Policies, and lights going unavailable."""

from __future__ import annotations

from datetime import timedelta

import pytest
from homeassistant.core import HomeAssistant
from keyframe_helpers import GROUP_LIGHT, brightness_pct, make_group, setup_integration, stored
from pytest_homeassistant_custom_component.common import async_fire_time_changed

from custom_components.keyframe_lights import controller as controller_module
from custom_components.keyframe_lights.const import STORAGE_KEY
from custom_components.keyframe_lights.engine.model import HoldPolicy

pytestmark = pytest.mark.usefixtures("panel_calls", "no_stagger", "noon")


async def start(hass, config_entry, hass_storage, policy: HoldPolicy):
    hass_storage[STORAGE_KEY] = stored(make_group(hold_policy=policy))
    runtime = await setup_integration(hass, config_entry)
    await hass.services.async_call("light", "turn_on", {"entity_id": GROUP_LIGHT}, blocking=True)
    await hass.async_block_till_done()
    assert brightness_pct(hass, "light.a") == 80
    return runtime


async def settle(hass: HomeAssistant, freezer, seconds: float = 15) -> None:
    """Let the in-flight window of the last command pass."""
    freezer.tick(timedelta(seconds=seconds))
    async_fire_time_changed(hass)
    await hass.async_block_till_done()


async def save_day(hass: HomeAssistant, runtime, brightness: float, policy: HoldPolicy) -> None:
    await runtime.async_save_group(make_group(hold_policy=policy, day_brightness=brightness))
    await hass.async_block_till_done()


def hold(runtime) -> dict:
    return runtime.status()["living"]["manual_hold"]


async def test_enforce_puts_the_light_back(hass, config_entry, lights, hass_storage, noon) -> None:
    runtime = await start(hass, config_entry, hass_storage, HoldPolicy.ENFORCE)
    await settle(hass, noon)
    lights["light.a"].external(brightness=255)
    await hass.async_block_till_done()
    assert brightness_pct(hass, "light.a") == 80
    assert hold(runtime) == {"group": False, "lights": []}


async def test_hold_light_holds_only_that_light(hass, config_entry, lights, hass_storage, noon) -> None:
    runtime = await start(hass, config_entry, hass_storage, HoldPolicy.HOLD_LIGHT)
    await settle(hass, noon)
    lights["light.a"].external(brightness=255)
    await hass.async_block_till_done()
    assert hold(runtime) == {"group": False, "lights": ["light.a"]}
    assert hass.states.get(GROUP_LIGHT).attributes["held_lights"] == ["light.a"]

    await save_day(hass, runtime, 50, HoldPolicy.HOLD_LIGHT)
    assert brightness_pct(hass, "light.a") == 100  # held
    assert brightness_pct(hass, "light.b") == 50  # still on the Timeline

    # Any Group Light adjustment hands every light back to the Timeline.
    await hass.services.async_call("light", "turn_on", {"entity_id": GROUP_LIGHT}, blocking=True)
    await hass.async_block_till_done()
    assert hold(runtime) == {"group": False, "lights": []}
    assert brightness_pct(hass, "light.a") == 50


async def test_hold_group_holds_every_light(hass, config_entry, lights, hass_storage, noon) -> None:
    runtime = await start(hass, config_entry, hass_storage, HoldPolicy.HOLD_GROUP)
    await settle(hass, noon)
    lights["light.b"].external(on=False)
    await hass.async_block_till_done()
    assert hold(runtime) == {"group": True, "lights": []}
    assert hass.states.get(GROUP_LIGHT).attributes["manual_hold"] is True

    await save_day(hass, runtime, 50, HoldPolicy.HOLD_GROUP)
    assert brightness_pct(hass, "light.a") == 80
    assert hass.states.get("light.b").state == "off"

    await hass.services.async_call(
        "light", "turn_on", {"entity_id": GROUP_LIGHT, "brightness_pct": 25}, blocking=True
    )
    await hass.async_block_till_done()
    assert hold(runtime) == {"group": False, "lights": []}
    assert brightness_pct(hass, "light.a") == 25
    assert brightness_pct(hass, "light.b") == 25


async def test_group_light_off_ends_manual_hold(hass, config_entry, lights, hass_storage, noon) -> None:
    runtime = await start(hass, config_entry, hass_storage, HoldPolicy.HOLD_GROUP)
    await settle(hass, noon)
    lights["light.a"].external(brightness=10)
    await hass.async_block_till_done()
    assert hold(runtime)["group"] is True
    await hass.services.async_call("light", "turn_off", {"entity_id": GROUP_LIGHT}, blocking=True)
    await hass.async_block_till_done()
    assert hold(runtime)["group"] is False
    assert hass.states.get("light.a").state == "off"


async def test_reports_matching_what_we_sent_are_not_manual(
    hass, config_entry, lights, hass_storage, noon
) -> None:
    runtime = await start(hass, config_entry, hass_storage, HoldPolicy.HOLD_GROUP)
    await settle(hass, noon)
    lights["light.a"].external(brightness=204, kelvin=4000)  # e.g. a late device report
    await hass.async_block_till_done()
    assert hold(runtime)["group"] is False


async def test_intermediate_reports_during_a_transition(hass, config_entry, lights, hass_storage, noon) -> None:
    runtime = await start(hass, config_entry, hass_storage, HoldPolicy.HOLD_GROUP)
    await settle(hass, noon)
    await save_day(hass, runtime, 50, HoldPolicy.HOLD_GROUP)  # sent with a 30 s transition
    # The bulb reports where it is halfway (80 % -> 50 %) with its own context.
    lights["light.a"].external(brightness=round(65 * 2.55))
    await hass.async_block_till_done()
    assert hold(runtime)["group"] is False
    # Hue reports intermediate and late values, so mid-transition brightness never
    # counts; switching it off against what we sent does.
    lights["light.a"].external(brightness=255)
    await hass.async_block_till_done()
    assert hold(runtime)["group"] is False
    lights["light.a"].external(on=False)
    await hass.async_block_till_done()
    assert hold(runtime)["group"] is True


@pytest.mark.real_confirm
async def test_passing_report_is_not_a_manual_change(hass, config_entry, lights, hass_storage, noon) -> None:
    """A deviating report that is gone again within CONFIRM_S (a late or intermediate
    report from a bridge) is not a Manual Change."""
    runtime = await start(hass, config_entry, hass_storage, HoldPolicy.HOLD_GROUP)
    await settle(hass, noon)
    lights["light.a"].external(brightness=round(73 * 2.55))
    await hass.async_block_till_done()
    lights["light.a"].external(brightness=round(80 * 2.55))  # back where we sent it
    await hass.async_block_till_done()
    await settle(hass, noon, controller_module.CONFIRM_S + 1)
    assert hold(runtime)["group"] is False


@pytest.mark.real_confirm
async def test_lasting_deviation_is_confirmed_after_delay(hass, config_entry, lights, hass_storage, noon) -> None:
    runtime = await start(hass, config_entry, hass_storage, HoldPolicy.HOLD_GROUP)
    await settle(hass, noon)
    lights["light.a"].external(brightness=round(30 * 2.55))
    await hass.async_block_till_done()
    assert hold(runtime)["group"] is False  # not yet: waiting for confirmation
    await settle(hass, noon, controller_module.CONFIRM_S + 1)
    assert hold(runtime)["group"] is True


@pytest.mark.real_confirm
async def test_our_new_command_cancels_pending_confirmation(hass, config_entry, lights, hass_storage, noon) -> None:
    """A Group Light adjustment while a report awaits confirmation wins: no hold."""
    runtime = await start(hass, config_entry, hass_storage, HoldPolicy.HOLD_GROUP)
    await settle(hass, noon)
    lights["light.a"].external(brightness=round(30 * 2.55))
    await hass.async_block_till_done()
    await hass.services.async_call(
        "light", "turn_on", {"entity_id": GROUP_LIGHT, "brightness_pct": 60}, blocking=True
    )
    await hass.async_block_till_done()
    await settle(hass, noon, controller_module.CONFIRM_S + 1)
    assert hold(runtime)["group"] is False


async def test_changes_while_group_is_off_are_ignored(hass, config_entry, lights, hass_storage, noon) -> None:
    """Changes to a light that is on while the group is off (here: power came back
    after the Group Light was switched off) are not Manual Changes. Switching a light
    on while the group is off switches the group on (test_switch_on.py)."""
    runtime = await start(hass, config_entry, hass_storage, HoldPolicy.ENFORCE)
    lights["light.a"].set_available(False)
    await hass.async_block_till_done()
    await hass.services.async_call("light", "turn_off", {"entity_id": GROUP_LIGHT}, blocking=True)
    await hass.async_block_till_done()
    await settle(hass, noon)
    lights["light.a"].set_available(True)  # back on, at 80 %
    await hass.async_block_till_done()
    lights["light.a"].external(brightness=255)
    await hass.async_block_till_done()
    assert brightness_pct(hass, "light.a") == 100
    assert hass.states.get(GROUP_LIGHT).state == "off"
    assert hold(runtime) == {"group": False, "lights": []}


async def test_changes_while_paused_are_ignored(hass, config_entry, lights, hass_storage, noon) -> None:
    runtime = await start(hass, config_entry, hass_storage, HoldPolicy.HOLD_GROUP)
    await runtime.controllers["living"].async_set_paused(True)
    await settle(hass, noon)
    lights["light.a"].external(brightness=255)
    await hass.async_block_till_done()
    assert hold(runtime)["group"] is False


async def test_resume_resends_lights_changed_while_paused(
    hass, config_entry, lights, hass_storage, noon
) -> None:
    """Issue #28: a light changed during a Timeline Pause whose target did not change
    was not resent on resume, and its next state report put the group on Manual Hold."""
    runtime = await start(hass, config_entry, hass_storage, HoldPolicy.HOLD_GROUP)
    controller = runtime.controllers["living"]
    await settle(hass, noon)
    await controller.async_set_paused(True)
    lights["light.a"].external(brightness=255)  # e.g. the lights were used meanwhile
    await hass.async_block_till_done()
    sent_before = len(lights["light.a"].calls)

    await controller.async_set_paused(False)
    await hass.async_block_till_done()
    assert len(lights["light.a"].calls) == sent_before + 1
    service, data = lights["light.a"].last
    assert service == "turn_on"
    assert data["transition"] == 1.0  # immediately, not over the update interval
    assert brightness_pct(hass, "light.a") == 80
    assert hold(runtime)["group"] is False

    # The bulb's own reports while it moves from 100 % back to 80 % are expected ...
    lights["light.a"].external(brightness=round(90 * 2.55))
    await hass.async_block_till_done()
    assert hold(runtime)["group"] is False
    # ... and so is its settled report afterwards.
    await settle(hass, noon)
    lights["light.a"].external(brightness=204, kelvin=4000)
    await hass.async_block_till_done()
    assert hold(runtime) == {"group": False, "lights": []}


async def test_resume_resends_every_light(hass, config_entry, lights, hass_storage, noon) -> None:
    runtime = await start(hass, config_entry, hass_storage, HoldPolicy.HOLD_LIGHT)
    controller = runtime.controllers["living"]
    await settle(hass, noon)
    await controller.async_set_paused(True)
    counts = {eid: len(light.calls) for eid, light in lights.items()}
    await controller.async_set_paused(False)
    await hass.async_block_till_done()
    assert {eid: len(light.calls) for eid, light in lights.items()} == {
        eid: count + 1 for eid, count in counts.items()
    }


async def test_group_light_on_resends_lights_changed_while_off(
    hass, config_entry, lights, hass_storage, noon
) -> None:
    runtime = await start(hass, config_entry, hass_storage, HoldPolicy.HOLD_GROUP)
    await hass.services.async_call("light", "turn_off", {"entity_id": GROUP_LIGHT}, blocking=True)
    await hass.async_block_till_done()
    await settle(hass, noon)
    lights["light.a"].external(brightness=255)
    await hass.async_block_till_done()
    await hass.services.async_call("light", "turn_on", {"entity_id": GROUP_LIGHT}, blocking=True)
    await hass.async_block_till_done()
    assert brightness_pct(hass, "light.a") == 80
    await settle(hass, noon)
    lights["light.a"].external(brightness=204, kelvin=4000)
    await hass.async_block_till_done()
    assert hold(runtime)["group"] is False


@pytest.mark.parametrize("policy", [HoldPolicy.HOLD_GROUP, HoldPolicy.HOLD_LIGHT, HoldPolicy.ENFORCE])
async def test_unavailable_light_rejoins_without_manual_hold(
    hass, config_entry, lights, hass_storage, noon, policy
) -> None:
    runtime = await start(hass, config_entry, hass_storage, policy)
    await settle(hass, noon)
    bulb = lights["light.a"]
    bulb.set_available(False)  # switched off at the wall
    await hass.async_block_till_done()
    assert hass.states.get("light.a").state == "unavailable"
    assert hold(runtime) == {"group": False, "lights": []}

    # Meanwhile the Timeline moves on; the unavailable light is skipped.
    await save_day(hass, runtime, 50, policy)
    assert brightness_pct(hass, "light.b") == 50

    # Power returns: the bulb comes up at full brightness and is put on the Timeline.
    bulb._attr_brightness = 255
    bulb.set_available(True)
    await hass.async_block_till_done()
    assert brightness_pct(hass, "light.a") == 50
    assert hold(runtime) == {"group": False, "lights": []}


async def test_returning_light_releases_its_own_hold(hass, config_entry, lights, hass_storage, noon) -> None:
    runtime = await start(hass, config_entry, hass_storage, HoldPolicy.HOLD_LIGHT)
    await settle(hass, noon)
    lights["light.a"].external(brightness=255)
    await hass.async_block_till_done()
    assert hold(runtime)["lights"] == ["light.a"]
    lights["light.a"].set_available(False)
    await hass.async_block_till_done()
    lights["light.a"].set_available(True)
    await hass.async_block_till_done()
    assert hold(runtime)["lights"] == []
    assert brightness_pct(hass, "light.a") == 80


async def test_our_commands_carry_our_context(hass, config_entry, lights, hass_storage, noon) -> None:
    runtime = await start(hass, config_entry, hass_storage, HoldPolicy.HOLD_GROUP)
    _service, _data, context = lights["light.a"].calls[-1]
    assert runtime.controllers["living"].is_own_context(context)
    # The Group Light's own service call is the parent, for logbook attribution.
    assert context.parent_id is not None
