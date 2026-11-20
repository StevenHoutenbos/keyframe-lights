"""Scene Override (issue #60): keyframe_lights.apply_scene shows a Scene on a Light Group
for a while, then restores what was there; reset ends it with restore."""

from __future__ import annotations

import logging
from dataclasses import replace
from datetime import time, timedelta
from typing import Any

import pytest
import voluptuous as vol
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ServiceValidationError
from keyframe_helpers import (
    GROUP_LIGHT,
    PAUSE_SWITCH,
    brightness_pct,
    evening_keyframe,
    local,
    make_group,
    setup_integration,
    stored,
)
from test_hold_cause import settle

from custom_components.keyframe_lights.const import STORAGE_KEY
from custom_components.keyframe_lights.engine.model import (
    HoldPolicy,
    Keyframe,
    KeyframeKind,
    LightGroup,
    LightSetting,
    Scene,
    Timeline,
)

pytestmark = pytest.mark.usefixtures("panel_calls", "no_stagger", "noon")

SELECT = "select.living_room_timeline_selection"


def group_with_bright(**kwargs: Any) -> LightGroup:
    """The sample group (Day 80 % until 20:00, then a 10 minute Fade to Night 20 %), plus
    "Bright" (100 %, 6500 K), "Dim" (30 %) and a "Standby" Timeline (Night, no weekday)."""
    group = make_group(**kwargs)
    scenes = {
        **group.scenes,
        "bright": Scene(
            id="bright", name="Bright", default=LightSetting(on=True, brightness=100, color_temp_kelvin=6500)
        ),
        "dim": Scene(
            id="dim", name="Dim", default=LightSetting(on=True, brightness=30, color_temp_kelvin=2700)
        ),
    }
    standby = Timeline(
        id="standby",
        name="Standby",
        weekdays=frozenset(),
        keyframes=(
            Keyframe(id="k_standby", scene_id="night", kind=KeyframeKind.CLOCK, clock_time=time(0, 0)),
        ),
    )
    return replace(group, scenes=scenes, timelines={**group.timelines, "standby": standby})


async def start(
    hass: HomeAssistant,
    config_entry,
    hass_storage,
    *,
    group: LightGroup | None = None,
    on: bool = True,
    policy: HoldPolicy = HoldPolicy.HOLD_GROUP,
):
    hass_storage[STORAGE_KEY] = stored(group or group_with_bright(hold_policy=policy))
    runtime = await setup_integration(hass, config_entry)
    if on:
        await hass.services.async_call("light", "turn_on", {"entity_id": GROUP_LIGHT}, blocking=True)
        await hass.async_block_till_done()
    return runtime


async def apply_scene(hass: HomeAssistant, scene: str = "Bright", **data: Any) -> None:
    await hass.services.async_call(
        "keyframe_lights",
        "apply_scene",
        {"entity_id": GROUP_LIGHT, "scene": scene, **data},
        blocking=True,
    )
    await hass.async_block_till_done()


async def reset(hass: HomeAssistant) -> None:
    await hass.services.async_call("keyframe_lights", "reset", {"entity_id": GROUP_LIGHT}, blocking=True)
    await hass.async_block_till_done()


def attributes(hass: HomeAssistant) -> dict[str, Any]:
    return hass.states.get(GROUP_LIGHT).attributes


def override_attrs(hass: HomeAssistant) -> tuple[Any, Any]:
    return attributes(hass)["scene_override"], attributes(hass)["scene_override_until"]


# --- start -------------------------------------------------------------------------


async def test_apply_scene_shows_the_scene_on_every_light(
    hass, config_entry, lights, hass_storage, noon
) -> None:
    await start(hass, config_entry, hass_storage)
    await settle(hass, noon)
    assert brightness_pct(hass, "light.a") == 80

    await apply_scene(hass)

    assert brightness_pct(hass, "light.a") == 100
    assert brightness_pct(hass, "light.b") == 100
    name, until = override_attrs(hass)
    assert name == "Bright"
    assert until.startswith("2026-10-19T12:15:15")  # 15 minutes after the call (settle moved 15 s)
    assert lights["light.a"].last[1]["transition"] == 1.0


async def test_apply_scene_accepts_a_scene_id(hass, config_entry, lights, hass_storage, noon) -> None:
    await start(hass, config_entry, hass_storage)
    await apply_scene(hass, scene="bright")
    assert override_attrs(hass)[0] == "Bright"


async def test_unknown_scene_is_rejected(hass, config_entry, lights, hass_storage, noon) -> None:
    await start(hass, config_entry, hass_storage)
    with pytest.raises(ServiceValidationError):
        await apply_scene(hass, scene="Nope")
    assert override_attrs(hass) == (None, None)


# --- timer end and reset: ends with restore -----------------------------------------


async def test_timer_end_restores_the_timeline(
    hass, config_entry, lights, hass_storage, noon, freezer
) -> None:
    await start(hass, config_entry, hass_storage)
    await settle(hass, noon)
    await apply_scene(hass)
    assert brightness_pct(hass, "light.a") == 100

    await settle(hass, freezer, 899)
    assert override_attrs(hass)[0] == "Bright"
    await settle(hass, freezer, 2)

    assert override_attrs(hass) == (None, None)
    assert brightness_pct(hass, "light.a") == 80
    assert brightness_pct(hass, "light.b") == 80
    assert lights["light.a"].last[1]["transition"] == 4.0  # return_transition default


async def test_reset_ends_the_override_with_restore(hass, config_entry, lights, hass_storage, noon) -> None:
    await start(hass, config_entry, hass_storage)
    await settle(hass, noon)
    await apply_scene(hass)

    await reset(hass)

    assert override_attrs(hass) == (None, None)
    assert brightness_pct(hass, "light.a") == 80
    assert hass.states.get(GROUP_LIGHT).state == "on"


async def test_reset_restores_the_saved_dimmer_level(hass, config_entry, lights, hass_storage, noon) -> None:
    runtime = await start(hass, config_entry, hass_storage)
    await settle(hass, noon)
    await hass.services.async_call(
        "light", "turn_on", {"entity_id": GROUP_LIGHT, "brightness": 90}, blocking=True
    )
    await hass.async_block_till_done()
    saved = runtime.status()["living"]["dimmer_position"]
    assert saved < 0

    await apply_scene(hass)
    assert runtime.status()["living"]["dimmer_position"] == 0  # neutral while the Scene shows
    assert brightness_pct(hass, "light.a") == 100

    await reset(hass)

    assert runtime.status()["living"]["dimmer_position"] == pytest.approx(saved)
    assert brightness_pct(hass, "light.a") < 80


async def test_group_that_was_off_is_switched_off_again(
    hass, config_entry, lights, hass_storage, noon, freezer
) -> None:
    await start(hass, config_entry, hass_storage, on=False)
    assert hass.states.get(GROUP_LIGHT).state == "off"

    await apply_scene(hass)
    assert hass.states.get(GROUP_LIGHT).state == "on"
    assert brightness_pct(hass, "light.a") == 100

    await settle(hass, freezer, 901)

    assert override_attrs(hass) == (None, None)
    assert hass.states.get(GROUP_LIGHT).state == "off"
    assert hass.states.get("light.a").state == "off"
    assert hass.states.get("light.b").state == "off"


async def test_held_group_gets_its_saved_states_back(hass, config_entry, lights, hass_storage, noon) -> None:
    runtime = await start(hass, config_entry, hass_storage, policy=HoldPolicy.HOLD_GROUP)
    await settle(hass, noon)
    lights["light.a"].external(brightness=38)
    await hass.async_block_till_done()
    assert runtime.status()["living"]["manual_hold"]["group"] is True

    await apply_scene(hass)
    assert runtime.status()["living"]["manual_hold"] == {"group": False, "lights": []}
    assert brightness_pct(hass, "light.a") == 100

    await reset(hass)

    assert runtime.status()["living"]["manual_hold"]["group"] is True
    assert runtime.status()["living"]["hold_cause"]["source"] == "device"
    assert brightness_pct(hass, "light.a") == 15  # the 38 they left it at
    assert brightness_pct(hass, "light.b") == 80


async def test_held_light_gets_its_saved_state_back_and_stays_held(
    hass, config_entry, lights, hass_storage, noon
) -> None:
    runtime = await start(hass, config_entry, hass_storage, policy=HoldPolicy.HOLD_LIGHT)
    await settle(hass, noon)
    lights["light.a"].external(brightness=38)
    await hass.async_block_till_done()
    assert runtime.status()["living"]["manual_hold"]["lights"] == ["light.a"]

    await apply_scene(hass)
    assert runtime.status()["living"]["manual_hold"]["lights"] == []

    await reset(hass)

    assert runtime.status()["living"]["manual_hold"]["lights"] == ["light.a"]
    assert brightness_pct(hass, "light.a") == 15
    assert brightness_pct(hass, "light.b") == 80


async def test_held_light_unavailable_at_the_end_waits_for_its_return(
    hass, config_entry, lights, hass_storage, noon
) -> None:
    runtime = await start(hass, config_entry, hass_storage, policy=HoldPolicy.HOLD_LIGHT)
    await settle(hass, noon)
    lights["light.a"].external(brightness=38)
    await hass.async_block_till_done()
    await apply_scene(hass)

    lights["light.a"].set_available(False)
    await hass.async_block_till_done()
    calls_before = len(lights["light.a"].calls)

    await reset(hass)

    assert override_attrs(hass) == (None, None)
    assert len(lights["light.a"].calls) == calls_before  # nothing sent while unavailable
    assert runtime.status()["living"]["manual_hold"]["lights"] == ["light.a"]

    lights["light.a"].set_available(True)
    await hass.async_block_till_done()

    service, data = lights["light.a"].last
    assert service == "turn_on"
    assert data["brightness"] == round(14.9 * 255 / 100)  # its saved state
    assert runtime.status()["living"]["manual_hold"]["lights"] == ["light.a"]


# --- ends without restore ----------------------------------------------------------


async def test_group_off_ends_the_override_without_restore(
    hass, config_entry, lights, hass_storage, noon, freezer
) -> None:
    await start(hass, config_entry, hass_storage)
    await apply_scene(hass)

    await hass.services.async_call("light", "turn_off", {"entity_id": GROUP_LIGHT}, blocking=True)
    await hass.async_block_till_done()
    assert override_attrs(hass) == (None, None)

    await settle(hass, freezer, 1000)
    assert hass.states.get(GROUP_LIGHT).state == "off"
    assert hass.states.get("light.a").state == "off"


async def test_dimming_the_group_ends_the_override_without_restore(
    hass, config_entry, lights, hass_storage, noon, freezer
) -> None:
    await start(hass, config_entry, hass_storage)
    await apply_scene(hass)

    await hass.services.async_call(
        "light", "turn_on", {"entity_id": GROUP_LIGHT, "brightness": 128}, blocking=True
    )
    await hass.async_block_till_done()
    assert override_attrs(hass) == (None, None)

    await settle(hass, freezer, 1000)
    assert override_attrs(hass) == (None, None)
    assert brightness_pct(hass, "light.a") < 80  # the dimmed Timeline, not restored


async def test_selecting_a_timeline_ends_the_override_without_restore(
    hass, config_entry, lights, hass_storage, noon, freezer
) -> None:
    await start(hass, config_entry, hass_storage)
    await apply_scene(hass)

    await hass.services.async_call(
        "keyframe_lights", "select_timeline", {"entity_id": SELECT, "timeline": "Standby"}, blocking=True
    )
    await hass.async_block_till_done()
    assert override_attrs(hass) == (None, None)

    await settle(hass, freezer, 1000)
    assert brightness_pct(hass, "light.a") == 20  # Standby, not the 80 % restore


async def test_manual_change_ends_the_override_without_restore(
    hass, config_entry, lights, hass_storage, noon, freezer
) -> None:
    runtime = await start(hass, config_entry, hass_storage, policy=HoldPolicy.HOLD_GROUP)
    await apply_scene(hass)
    await settle(hass, freezer)  # our own Scene command's in-flight window is over (ADR 0002)

    lights["light.a"].external(brightness=38)
    await hass.async_block_till_done()
    await settle(hass, freezer)  # the deviation is confirmed after CONFIRM_S
    assert override_attrs(hass) == (None, None)
    # The group's Hold Policy reacts as usual.
    assert runtime.status()["living"]["manual_hold"]["group"] is True

    await settle(hass, freezer, 1000)
    assert brightness_pct(hass, "light.b") == 100  # the Scene stays, nothing restored


async def test_deleting_the_applied_scene_ends_the_override_with_info_log(
    hass, config_entry, lights, hass_storage, noon, caplog
) -> None:
    runtime = await start(hass, config_entry, hass_storage)
    await apply_scene(hass)
    group = runtime.config.groups["living"]
    trimmed = replace(group, scenes={k: v for k, v in group.scenes.items() if k != "bright"})

    caplog.set_level(logging.INFO, logger="custom_components.keyframe_lights")
    await runtime.async_save_group(trimmed)
    await hass.async_block_till_done()

    assert override_attrs(hass) == (None, None)
    assert "Bright" in caplog.text and "deleted" in caplog.text
    assert any(r.levelno == logging.INFO and "override" in r.getMessage() for r in caplog.records)


async def test_pause_holds_the_override_until_resume(
    hass, config_entry, lights, hass_storage, noon, freezer
) -> None:
    await start(hass, config_entry, hass_storage)
    await apply_scene(hass, duration=60)

    await hass.services.async_call("switch", "turn_off", {"entity_id": PAUSE_SWITCH}, blocking=True)
    await hass.async_block_till_done()
    calls_while_paused = len(lights["light.a"].calls)
    await settle(hass, freezer, 120)
    assert len(lights["light.a"].calls) == calls_while_paused  # nothing sent while paused

    await hass.services.async_call("switch", "turn_on", {"entity_id": PAUSE_SWITCH}, blocking=True)
    await hass.async_block_till_done()

    assert override_attrs(hass) == (None, None)  # its time passed: restored on resume
    assert brightness_pct(hass, "light.a") == 80


# --- replacing, restarting, keyframes -----------------------------------------------


async def test_calling_again_replaces_the_scene_and_restarts_the_timer(
    hass, config_entry, lights, hass_storage, noon, freezer
) -> None:
    await start(hass, config_entry, hass_storage, on=False)
    await apply_scene(hass)  # 15 minutes from 12:00
    await settle(hass, freezer, 600)

    await apply_scene(hass, scene="Dim")  # restarts: 15 minutes from 12:10
    assert override_attrs(hass)[0] == "Dim"
    assert override_attrs(hass)[1].startswith("2026-10-19T12:25:00")
    assert brightness_pct(hass, "light.a") == 30

    await settle(hass, freezer, 600)  # 12:20, the first call's end has passed
    assert override_attrs(hass)[0] == "Dim"

    await settle(hass, freezer, 301)  # past 12:25

    # The snapshot of the first call is kept: the group was off before it.
    assert override_attrs(hass) == (None, None)
    assert hass.states.get(GROUP_LIGHT).state == "off"


async def test_keyframe_during_the_override_does_not_end_it(
    hass, config_entry, lights, hass_storage, freezer
) -> None:
    freezer.move_to(local(19, 30))
    group = group_with_bright(
        hold_policy=HoldPolicy.HOLD_GROUP, evening=evening_keyframe(auto_on=True, reset_dimmer=True)
    )
    await start(hass, config_entry, hass_storage, group=group)
    await apply_scene(hass, duration=3600)

    await settle(hass, freezer, 40 * 60)  # 20:10: the Timeline's Night keyframe has arrived

    assert override_attrs(hass)[0] == "Bright"
    assert brightness_pct(hass, "light.a") == 100  # not the Night scene


async def test_restart_mid_override_reapplies_the_scene_and_ends_on_time(
    hass, config_entry, lights, hass_storage, noon, freezer
) -> None:
    await start(hass, config_entry, hass_storage)
    await apply_scene(hass)
    before = override_attrs(hass)
    await settle(hass, freezer, 300)

    assert await hass.config_entries.async_reload(config_entry.entry_id)
    await hass.async_block_till_done()

    assert override_attrs(hass) == before  # same Scene, same end time
    assert brightness_pct(hass, "light.a") == 100
    await settle(hass, freezer, 601)
    assert override_attrs(hass) == (None, None)
    assert brightness_pct(hass, "light.a") == 80


async def test_restart_after_the_end_time_restores_at_once(
    hass, config_entry, lights, hass_storage, noon, freezer
) -> None:
    await start(hass, config_entry, hass_storage)
    await apply_scene(hass)
    freezer.tick(timedelta(seconds=1000))  # the end passed while Home Assistant was down

    assert await hass.config_entries.async_reload(config_entry.entry_id)
    await hass.async_block_till_done()

    assert override_attrs(hass) == (None, None)
    assert brightness_pct(hass, "light.a") == 80


# --- duration bounds -----------------------------------------------------------------


async def test_duration_defaults_to_15_minutes(hass, config_entry, lights, hass_storage, noon) -> None:
    await start(hass, config_entry, hass_storage)
    await apply_scene(hass)
    assert override_attrs(hass)[1].startswith("2026-10-19T12:15:00")


@pytest.mark.parametrize("seconds", [59, 86401, 0, -60])
async def test_duration_outside_one_minute_to_24_hours_is_rejected(
    hass, config_entry, lights, hass_storage, noon, seconds
) -> None:
    await start(hass, config_entry, hass_storage)
    with pytest.raises(vol.Invalid):
        await apply_scene(hass, duration=seconds)
    assert override_attrs(hass) == (None, None)


@pytest.mark.parametrize(("seconds", "end"), [(60, "2026-10-19T12:01:00"), (86400, "2026-10-20T12:00:00")])
async def test_duration_bounds_are_accepted(
    hass, config_entry, lights, hass_storage, noon, seconds, end
) -> None:
    await start(hass, config_entry, hass_storage)
    await apply_scene(hass, duration=seconds)
    assert override_attrs(hass)[1].startswith(end)
