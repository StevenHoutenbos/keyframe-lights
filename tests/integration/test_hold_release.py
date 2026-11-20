"""Hold Policy release clocks (issue #62): a Manual Hold releases by itself N minutes after
it started or after activity on the held light(s), with a 4 s crossfade back to the
Timeline. Timers, restarts, pause/preview/off, the early ends, and the interaction with
Scene Override (#60).

Times: `start` settles 15 s after the Group Light is switched on (12:00:00 -> 12:00:15,
so the bulbs' in-flight window is over). Every hold below starts at BASE (12:00:15); `at`
gives the ISO time `offset` seconds after it.
"""

from __future__ import annotations

import logging
from dataclasses import replace
from datetime import datetime, timedelta
from typing import Any

import pytest
from homeassistant.core import HomeAssistant
from keyframe_helpers import (
    GROUP_LIGHT,
    PAUSE_SWITCH,
    brightness_pct,
    make_group,
    setup_integration,
    stored,
)
from test_hold_cause import settle, status

from custom_components.keyframe_lights.const import STORAGE_KEY
from custom_components.keyframe_lights.engine.model import HoldPolicy, LightGroup
from custom_components.keyframe_lights.schema import group_problem

pytestmark = pytest.mark.usefixtures("panel_calls", "no_stagger", "noon")

SELECT = "select.living_room_timeline_selection"
TRANSITION_S = 4.0  # the release crossfade, as a Timeline selection
BASE = datetime(2026, 10, 19, 12, 0, 15)


def at(offset_s: int) -> str:
    """The ISO time (local) `offset_s` seconds after BASE, as the entity attributes show it."""
    return f"2026-10-19T{BASE + timedelta(seconds=offset_s):%H:%M:%S}"


async def start(
    hass: HomeAssistant,
    config_entry,
    hass_storage,
    freezer,
    *,
    minutes: int = 1,
    policy: HoldPolicy = HoldPolicy.HOLD_LIGHT,
    group: LightGroup | None = None,
):
    base = group or make_group(hold_policy=policy)
    hass_storage[STORAGE_KEY] = stored(replace(base, hold_release_minutes=minutes))
    runtime = await setup_integration(hass, config_entry)
    await hass.services.async_call("light", "turn_on", {"entity_id": GROUP_LIGHT}, blocking=True)
    await hass.async_block_till_done()
    await settle(hass, freezer, 15)  # 12:00:15 == BASE
    return runtime


def attrs(hass: HomeAssistant) -> dict[str, Any]:
    return hass.states.get(GROUP_LIGHT).attributes


def light_release(runtime, eid: str) -> str | None:
    return status(runtime)["hold_release_at"]["lights"].get(eid)


def group_release(runtime) -> str | None:
    return status(runtime)["hold_release_at"]["group"]


def sent(lights: dict[str, Any], eid: str) -> int:
    return len(lights[eid].calls)


# --- release ------------------------------------------------------------------------


async def test_held_light_releases_after_the_minutes_with_a_four_second_crossfade(
    hass, config_entry, lights, hass_storage, freezer
) -> None:
    runtime = await start(hass, config_entry, hass_storage, freezer, minutes=1, policy=HoldPolicy.HOLD_LIGHT)
    lights["light.a"].external(brightness=38)  # BASE
    await hass.async_block_till_done()
    assert light_release(runtime, "light.a").startswith(at(60))

    await settle(hass, freezer, 59)
    assert status(runtime)["manual_hold"] == {"group": False, "lights": ["light.a"]}
    assert brightness_pct(hass, "light.a") == 15

    b_calls = sent(lights, "light.b")
    await settle(hass, freezer, 2)
    assert status(runtime)["manual_hold"] == {"group": False, "lights": []}
    assert brightness_pct(hass, "light.a") == 80
    assert lights["light.a"].last[1]["transition"] == TRANSITION_S
    assert sent(lights, "light.b") == b_calls  # only the released light is sent a command


async def test_group_hold_releases_the_whole_group_and_exposes_manual_hold_until(
    hass, config_entry, lights, hass_storage, freezer
) -> None:
    runtime = await start(hass, config_entry, hass_storage, freezer, minutes=1, policy=HoldPolicy.HOLD_GROUP)
    lights["light.a"].external(brightness=38)
    await hass.async_block_till_done()
    assert group_release(runtime).startswith(at(60))
    assert attrs(hass)["manual_hold_until"].startswith(at(60))

    await settle(hass, freezer, 61)
    assert status(runtime)["manual_hold"] == {"group": False, "lights": []}
    assert brightness_pct(hass, "light.a") == 80
    assert brightness_pct(hass, "light.b") == 80
    assert attrs(hass)["manual_hold_until"] is None


async def test_manual_hold_until_is_the_latest_of_the_holds(
    hass, config_entry, lights, hass_storage, freezer
) -> None:
    runtime = await start(hass, config_entry, hass_storage, freezer, minutes=2, policy=HoldPolicy.HOLD_LIGHT)
    lights["light.a"].external(brightness=38)  # releases at 120 s
    await hass.async_block_till_done()
    await settle(hass, freezer, 30)
    lights["light.b"].external(brightness=38)  # releases at 150 s
    await hass.async_block_till_done()
    assert attrs(hass)["manual_hold_until"].startswith(at(150))

    await settle(hass, freezer, 91)  # 121 s: light a is back, light b still held
    assert status(runtime)["manual_hold"] == {"group": False, "lights": ["light.b"]}
    assert brightness_pct(hass, "light.a") == 80
    assert attrs(hass)["manual_hold_until"].startswith(at(150))

    await settle(hass, freezer, 30)  # 151 s
    assert attrs(hass)["manual_hold_until"] is None


# --- activity -----------------------------------------------------------------------


async def test_activity_on_a_held_light_restarts_its_clock_without_a_manual_change(
    hass, config_entry, lights, hass_storage, freezer, caplog
) -> None:
    runtime = await start(hass, config_entry, hass_storage, freezer, minutes=1, policy=HoldPolicy.HOLD_LIGHT)
    caplog.set_level(logging.INFO, logger="custom_components.keyframe_lights")
    lights["light.a"].external(brightness=38)  # BASE, releases at 60 s
    await hass.async_block_till_done()
    await settle(hass, freezer, 40)  # 40 s

    lights["light.a"].external(brightness=20)  # still adjusting: restarts, releases at 100 s
    await hass.async_block_till_done()
    assert light_release(runtime, "light.a").startswith(at(100))
    assert attrs(hass)["manual_hold_until"].startswith(at(100))  # the Group Light shows it too
    assert len(status(runtime)["manual_changes"]) == 1  # no record from activity
    assert caplog.text.count("Manual Change on") == 1

    await settle(hass, freezer, 50)  # 90 s: still held
    assert status(runtime)["manual_hold"]["lights"] == ["light.a"]
    await settle(hass, freezer, 11)  # 101 s
    assert status(runtime)["manual_hold"]["lights"] == []


async def test_activity_on_any_member_restarts_a_group_hold(
    hass, config_entry, lights, hass_storage, freezer
) -> None:
    runtime = await start(hass, config_entry, hass_storage, freezer, minutes=1, policy=HoldPolicy.HOLD_GROUP)
    lights["light.a"].external(brightness=38)
    await hass.async_block_till_done()
    await settle(hass, freezer, 40)
    lights["light.b"].external(brightness=20)  # another member: restarts the group's clock
    await hass.async_block_till_done()

    assert group_release(runtime).startswith(at(100))
    assert attrs(hass)["manual_hold_until"].startswith(at(100))
    assert len(status(runtime)["manual_changes"]) == 1


async def test_our_own_context_does_not_restart_the_clock(
    hass, config_entry, lights, hass_storage, freezer
) -> None:
    """A late report of our own command (a bridge) carries our Context: no restart."""
    runtime = await start(hass, config_entry, hass_storage, freezer, minutes=1, policy=HoldPolicy.HOLD_LIGHT)
    own = lights["light.b"].calls[-1][2]  # the Context of our last command
    lights["light.a"].external(brightness=38)  # BASE, releases at 60 s
    await hass.async_block_till_done()
    await settle(hass, freezer, 40)

    hass.states.async_set(
        "light.a",
        "on",
        {"brightness": 200, "color_temp_kelvin": 4000, "supported_color_modes": ["color_temp"]},
        context=own,
    )
    await hass.async_block_till_done()
    assert light_release(runtime, "light.a").startswith(at(60))

    await settle(hass, freezer, 21)  # 61 s
    assert status(runtime)["manual_hold"]["lights"] == []


# --- zero, Enforce, and when it cannot be driven ---------------------------------


async def test_zero_minutes_means_a_hold_never_releases_on_its_own(
    hass, config_entry, lights, hass_storage, freezer
) -> None:
    runtime = await start(hass, config_entry, hass_storage, freezer, minutes=0, policy=HoldPolicy.HOLD_LIGHT)
    lights["light.a"].external(brightness=38)
    await hass.async_block_till_done()
    await settle(hass, freezer, 3600)
    assert status(runtime)["manual_hold"]["lights"] == ["light.a"]
    assert light_release(runtime, "light.a") is None
    assert attrs(hass)["manual_hold_until"] is None


async def test_enforce_ignores_the_setting(hass, config_entry, lights, hass_storage, freezer) -> None:
    runtime = await start(hass, config_entry, hass_storage, freezer, minutes=1, policy=HoldPolicy.ENFORCE)
    lights["light.a"].external(brightness=38)
    await hass.async_block_till_done()
    assert brightness_pct(hass, "light.a") == 80  # put back on the Timeline at once
    assert status(runtime)["hold_release_at"] == {"group": None, "lights": {}}
    assert attrs(hass)["manual_hold_until"] is None


async def test_paused_group_drops_the_hold_silently_at_its_time(
    hass, config_entry, lights, hass_storage, freezer
) -> None:
    runtime = await start(hass, config_entry, hass_storage, freezer, minutes=1, policy=HoldPolicy.HOLD_GROUP)
    lights["light.a"].external(brightness=38)
    await hass.async_block_till_done()
    await hass.services.async_call("switch", "turn_off", {"entity_id": PAUSE_SWITCH}, blocking=True)
    await hass.async_block_till_done()
    a_calls, b_calls = sent(lights, "light.a"), sent(lights, "light.b")

    await settle(hass, freezer, 61)
    assert status(runtime)["manual_hold"] == {"group": False, "lights": []}
    assert sent(lights, "light.a") == a_calls and sent(lights, "light.b") == b_calls
    assert brightness_pct(hass, "light.a") == 15

    await hass.services.async_call("switch", "turn_on", {"entity_id": PAUSE_SWITCH}, blocking=True)
    await hass.async_block_till_done()
    assert brightness_pct(hass, "light.a") == 80  # resuming takes control as always


async def test_group_off_drops_the_hold_silently(hass, config_entry, lights, hass_storage, freezer) -> None:
    runtime = await start(hass, config_entry, hass_storage, freezer, minutes=1, policy=HoldPolicy.HOLD_GROUP)
    lights["light.a"].external(brightness=38)
    await hass.async_block_till_done()
    await hass.services.async_call("light", "turn_off", {"entity_id": GROUP_LIGHT}, blocking=True)
    await hass.async_block_till_done()
    a_calls, b_calls = sent(lights, "light.a"), sent(lights, "light.b")

    await settle(hass, freezer, 61)
    assert status(runtime)["manual_hold"] == {"group": False, "lights": []}
    assert sent(lights, "light.a") == a_calls and sent(lights, "light.b") == b_calls


async def test_previewing_group_drops_the_hold_silently(
    hass, config_entry, lights, hass_storage, freezer
) -> None:
    """A Preview has the lights (preview.py calls begin/end on the controller)."""
    runtime = await start(hass, config_entry, hass_storage, freezer, minutes=1, policy=HoldPolicy.HOLD_GROUP)
    lights["light.a"].external(brightness=38)
    await hass.async_block_till_done()
    controller = runtime.controllers["living"]
    controller.async_begin_preview()
    a_calls = sent(lights, "light.a")

    await settle(hass, freezer, 61)
    assert status(runtime)["manual_hold"] == {"group": False, "lights": []}
    assert sent(lights, "light.a") == a_calls

    await controller.async_end_preview()
    await hass.async_block_till_done()
    assert brightness_pct(hass, "light.a") == 80


# --- restart ------------------------------------------------------------------------


async def test_restart_before_the_end_time_keeps_the_countdown(
    hass, config_entry, lights, hass_storage, freezer
) -> None:
    await start(hass, config_entry, hass_storage, freezer, minutes=1, policy=HoldPolicy.HOLD_LIGHT)
    lights["light.a"].external(brightness=38)  # BASE, releases at 60 s
    await hass.async_block_till_done()
    await settle(hass, freezer, 30)

    assert await hass.config_entries.async_reload(config_entry.entry_id)
    await hass.async_block_till_done()
    runtime = config_entry.runtime_data
    assert light_release(runtime, "light.a").startswith(at(60))
    assert status(runtime)["manual_hold"]["lights"] == ["light.a"]
    assert brightness_pct(hass, "light.a") == 15

    await settle(hass, freezer, 31)  # 61 s
    assert status(runtime)["manual_hold"]["lights"] == []
    assert brightness_pct(hass, "light.a") == 80


async def test_restart_after_the_end_time_releases_at_once_with_the_crossfade(
    hass, config_entry, lights, hass_storage, freezer
) -> None:
    await start(hass, config_entry, hass_storage, freezer, minutes=1, policy=HoldPolicy.HOLD_LIGHT)
    lights["light.a"].external(brightness=38)  # BASE, releases at 60 s
    await hass.async_block_till_done()
    freezer.tick(timedelta(seconds=70))  # the release passed while Home Assistant was down

    assert await hass.config_entries.async_reload(config_entry.entry_id)
    await hass.async_block_till_done()
    runtime = config_entry.runtime_data
    assert status(runtime)["manual_hold"] == {"group": False, "lights": []}
    assert brightness_pct(hass, "light.a") == 80
    assert lights["light.a"].last[1]["transition"] == TRANSITION_S


# --- early ends cancel the clock ----------------------------------------------------


@pytest.mark.parametrize("ending", ["reset", "adjust", "select"])
async def test_early_ends_cancel_the_clock(hass, config_entry, lights, hass_storage, freezer, ending) -> None:
    runtime = await start(hass, config_entry, hass_storage, freezer, minutes=1, policy=HoldPolicy.HOLD_GROUP)
    lights["light.a"].external(brightness=38)
    await hass.async_block_till_done()

    if ending == "reset":
        await hass.services.async_call("keyframe_lights", "reset", {"entity_id": GROUP_LIGHT}, blocking=True)
    elif ending == "adjust":
        await hass.services.async_call(
            "light", "turn_on", {"entity_id": GROUP_LIGHT, "brightness": 128}, blocking=True
        )
    else:
        await hass.services.async_call(
            "keyframe_lights",
            "select_timeline",
            {"entity_id": SELECT, "timeline": "Every day"},
            blocking=True,
        )
    await hass.async_block_till_done()
    assert status(runtime)["hold_release_at"] == {"group": None, "lights": {}}
    assert attrs(hass)["manual_hold_until"] is None

    a_calls = sent(lights, "light.a")
    await settle(hass, freezer, 61)
    assert sent(lights, "light.a") == a_calls  # the old clock sends nothing


# --- bounds -------------------------------------------------------------------------


@pytest.mark.parametrize("minutes", [0, 1, 12, 1440])
def test_zero_one_and_1440_minutes_are_accepted(minutes: int) -> None:
    data = replace(make_group(), hold_release_minutes=minutes).to_dict()
    assert group_problem(data) is None


@pytest.mark.parametrize("minutes", [-1, 1441, 1.5, True, "5"])
def test_minutes_outside_the_range_or_not_whole_are_refused(minutes) -> None:
    data = replace(make_group(), hold_release_minutes=0).to_dict()
    data["hold_release_minutes"] = minutes
    assert group_problem(data) is not None


# --- Scene Override (#60) -------------------------------------------------------------


async def test_a_held_light_comes_back_on_hold_with_a_fresh_clock_after_a_scene_override(
    hass, config_entry, lights, hass_storage, freezer
) -> None:
    runtime = await start(hass, config_entry, hass_storage, freezer, minutes=5, policy=HoldPolicy.HOLD_LIGHT)
    lights["light.a"].external(brightness=38)  # BASE, would release at 300 s
    await hass.async_block_till_done()
    await settle(hass, freezer, 60)  # 60 s

    await hass.services.async_call(
        "keyframe_lights",
        "apply_scene",
        {"entity_id": GROUP_LIGHT, "scene": "Night", "duration": 600},
        blocking=True,
    )
    await hass.async_block_till_done()
    assert status(runtime)["manual_hold"]["lights"] == []  # the clock does not run in the override

    await settle(hass, freezer, 599)  # 659 s: still in the override
    assert attrs(hass)["scene_override"] == "Night"

    await settle(hass, freezer, 1)  # 660 s: restored, held again with a fresh clock
    assert attrs(hass)["scene_override"] is None
    assert status(runtime)["manual_hold"]["lights"] == ["light.a"]
    assert brightness_pct(hass, "light.a") == 15
    assert light_release(runtime, "light.a").startswith(at(960))  # 660 s + 5 minutes

    await settle(hass, freezer, 299)  # 959 s
    assert status(runtime)["manual_hold"]["lights"] == ["light.a"]
    await settle(hass, freezer, 2)  # 961 s
    assert status(runtime)["manual_hold"]["lights"] == []
    assert brightness_pct(hass, "light.a") == 80


# --- minutes changed while holds are running (#62) ---------------------------------------


def saved_group(minutes: int, policy: HoldPolicy = HoldPolicy.HOLD_LIGHT) -> LightGroup:
    return replace(make_group(hold_policy=policy), hold_release_minutes=minutes)


async def test_setting_minutes_gives_existing_holds_a_fresh_clock(
    hass, config_entry, lights, hass_storage, freezer
) -> None:
    runtime = await start(hass, config_entry, hass_storage, freezer, minutes=0, policy=HoldPolicy.HOLD_LIGHT)
    lights["light.a"].external(brightness=38)  # BASE: a hold that never releases on its own
    await hass.async_block_till_done()
    await settle(hass, freezer, 30)

    await runtime.async_save_group(saved_group(1))  # 30 s: a full minute from now
    await hass.async_block_till_done()
    assert light_release(runtime, "light.a").startswith(at(90))
    assert attrs(hass)["manual_hold_until"].startswith(at(90))

    await settle(hass, freezer, 59)  # 89 s
    assert status(runtime)["manual_hold"]["lights"] == ["light.a"]
    await settle(hass, freezer, 2)  # 91 s
    assert status(runtime)["manual_hold"]["lights"] == []


async def test_setting_minutes_back_to_zero_drops_the_clocks_but_keeps_the_holds(
    hass, config_entry, lights, hass_storage, freezer
) -> None:
    runtime = await start(hass, config_entry, hass_storage, freezer, minutes=1, policy=HoldPolicy.HOLD_GROUP)
    lights["light.a"].external(brightness=38)
    await hass.async_block_till_done()

    await runtime.async_save_group(saved_group(0, HoldPolicy.HOLD_GROUP))
    await hass.async_block_till_done()
    assert group_release(runtime) is None
    assert attrs(hass)["manual_hold_until"] is None

    await settle(hass, freezer, 120)
    assert status(runtime)["manual_hold"]["group"] is True


async def test_a_hold_restored_without_a_clock_gets_one_at_startup(
    hass, config_entry, lights, hass_storage, freezer
) -> None:
    """Held while the minutes were 0; Home Assistant restarts with the minutes set."""
    await start(hass, config_entry, hass_storage, freezer, minutes=0, policy=HoldPolicy.HOLD_LIGHT)
    lights["light.a"].external(brightness=38)  # BASE
    await hass.async_block_till_done()
    await settle(hass, freezer, 30)

    hass_storage[STORAGE_KEY] = stored(saved_group(1))
    assert await hass.config_entries.async_reload(config_entry.entry_id)
    await hass.async_block_till_done()
    runtime = config_entry.runtime_data
    assert status(runtime)["manual_hold"]["lights"] == ["light.a"]
    assert light_release(runtime, "light.a").startswith(at(90))  # restart time + a minute
