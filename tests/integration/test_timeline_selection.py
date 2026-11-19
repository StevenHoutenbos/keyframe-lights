"""Selecting a Timeline as the Active Timeline until cleared (issue #12)."""

from __future__ import annotations

import logging
from dataclasses import replace
from datetime import time, timedelta
from typing import Any

import pytest
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ServiceValidationError
from keyframe_helpers import (
    GROUP_LIGHT,
    brightness_pct,
    local,
    make_group,
    setup_integration,
    stored,
)
from pytest_homeassistant_custom_component.common import async_fire_time_changed

from custom_components.keyframe_lights.const import STORAGE_KEY
from custom_components.keyframe_lights.controller import RestoreData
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


def group_with_timelines(**kwargs: Any) -> LightGroup:
    """The sample group (Day 80 % until 20:00, every day) plus "Standby" (always the
    Night scene, 20 %) and "Off" (always off), assigned to no weekday."""
    group = make_group(**kwargs)

    def always(timeline_id: str, name: str, scene_id: str) -> Timeline:
        keyframe = Keyframe(
            id=f"k_{timeline_id}", scene_id=scene_id, kind=KeyframeKind.CLOCK, clock_time=time(0, 0)
        )
        return Timeline(id=timeline_id, name=name, weekdays=frozenset(), keyframes=(keyframe,))

    scenes = {**group.scenes, "off": Scene(id="off", name="Off", default=LightSetting(on=False))}
    timelines = {
        **group.timelines,
        "standby": always("standby", "Standby", "night"),
        "off": always("off", "Off", "off"),
    }
    return replace(group, scenes=scenes, timelines=timelines)


async def start(hass, config_entry, hass_storage, group: LightGroup | None = None, *, on: bool = True):
    hass_storage[STORAGE_KEY] = stored(group or group_with_timelines())
    runtime = await setup_integration(hass, config_entry)
    await hass.services.async_call("light", "turn_on", {"entity_id": GROUP_LIGHT}, blocking=True)
    await hass.async_block_till_done()
    if not on:
        await hass.services.async_call("light", "turn_off", {"entity_id": GROUP_LIGHT}, blocking=True)
        await hass.async_block_till_done()
    return runtime


async def select(hass: HomeAssistant, option: str) -> None:
    await hass.services.async_call(
        "select", "select_option", {"entity_id": SELECT, "option": option}, blocking=True
    )
    await hass.async_block_till_done()


async def settle(hass: HomeAssistant, freezer, seconds: float = 15) -> None:
    freezer.tick(timedelta(seconds=seconds))
    async_fire_time_changed(hass)
    await hass.async_block_till_done()


def status(runtime) -> dict:
    return runtime.status()["living"]


async def test_select_entity_lists_timelines_and_defaults_to_automatic(
    hass, config_entry, lights, hass_storage
):
    runtime = await start(hass, config_entry, hass_storage)
    state = hass.states.get(SELECT)
    assert state.state == "Automatic"
    assert state.attributes["options"] == ["Automatic", "Every day", "Standby", "Off"]
    assert status(runtime)["selected_timeline_id"] is None
    assert status(runtime)["active_timeline_id"] == "all"


async def test_selecting_a_timeline_crossfades_and_clearing_returns(
    hass, config_entry, lights, hass_storage, noon
):
    runtime = await start(hass, config_entry, hass_storage)
    await settle(hass, noon)
    assert brightness_pct(hass, "light.a") == 80
    counts = {eid: len(light.calls) for eid, light in lights.items()}

    await select(hass, "Standby")

    assert hass.states.get(SELECT).state == "Standby"
    assert status(runtime)["selected_timeline_id"] == "standby"
    assert status(runtime)["active_timeline_id"] == "standby"
    for eid, light in lights.items():
        assert len(light.calls) == counts[eid] + 1
        service, data = light.last
        assert (service, data["transition"]) == ("turn_on", 4.0)
        assert brightness_pct(hass, eid) == 20

    await settle(hass, noon)
    assert status(runtime)["manual_hold"] == {"group": False, "lights": []}
    assert status(runtime)["manual_changes"] == []

    await select(hass, "Automatic")
    assert status(runtime)["selected_timeline_id"] is None
    assert status(runtime)["active_timeline_id"] == "all"
    assert brightness_pct(hass, "light.a") == 80
    assert lights["light.a"].last[1]["transition"] == 4.0


async def test_selection_persists_past_midnight(hass, config_entry, lights, hass_storage, noon):
    runtime = await start(hass, config_entry, hass_storage)
    await select(hass, "Standby")
    noon.move_to(local(12, day=20))  # the next day
    async_fire_time_changed(hass)
    await hass.async_block_till_done()
    assert status(runtime)["active_timeline_id"] == "standby"
    assert brightness_pct(hass, "light.a") == 20


def test_selection_is_restored_with_the_group_state():
    data = RestoreData(is_on=True, selected_timeline_id="standby")
    assert RestoreData.from_dict(data.as_dict()).selected_timeline_id == "standby"
    assert RestoreData.from_dict({}).selected_timeline_id is None


async def test_selecting_ends_manual_hold_and_resets_the_dimmer(
    hass, config_entry, lights, hass_storage, noon
):
    runtime = await start(
        hass, config_entry, hass_storage, group_with_timelines(hold_policy=HoldPolicy.HOLD_GROUP)
    )
    await hass.services.async_call(
        "light", "turn_on", {"entity_id": GROUP_LIGHT, "brightness_pct": 40}, blocking=True
    )
    await settle(hass, noon)
    lights["light.a"].external(brightness=38)
    await hass.async_block_till_done()
    assert status(runtime)["manual_hold"]["group"] is True
    assert status(runtime)["dimmer_position"] != 0

    await select(hass, "Standby")

    assert status(runtime)["manual_hold"] == {"group": False, "lights": []}
    assert status(runtime)["dimmer_position"] == 0
    assert brightness_pct(hass, "light.a") == 20
    assert brightness_pct(hass, "light.b") == 20


async def test_a_group_that_is_off_stays_off(hass, config_entry, lights, hass_storage, noon):
    runtime = await start(hass, config_entry, hass_storage, on=False)
    await settle(hass, noon)
    counts = {eid: len(light.calls) for eid, light in lights.items()}

    await select(hass, "Standby")

    assert status(runtime)["selected_timeline_id"] == "standby"
    assert status(runtime)["is_on"] is False
    assert {eid: len(light.calls) for eid, light in lights.items()} == counts


async def test_service_can_turn_the_group_on(hass, config_entry, lights, hass_storage, noon):
    runtime = await start(hass, config_entry, hass_storage, on=False)
    await settle(hass, noon)

    await hass.services.async_call(
        "keyframe_lights",
        "select_timeline",
        {"entity_id": SELECT, "timeline": "Standby", "turn_on": True},
        blocking=True,
    )
    await hass.async_block_till_done()

    assert status(runtime)["is_on"] is True
    assert hass.states.get(GROUP_LIGHT).state == "on"
    assert brightness_pct(hass, "light.a") == 20


async def test_service_without_a_timeline_clears_the_selection(hass, config_entry, lights, hass_storage):
    runtime = await start(hass, config_entry, hass_storage)
    await select(hass, "Off")
    assert hass.states.get("light.a").state == "off"
    await hass.services.async_call("keyframe_lights", "select_timeline", {"entity_id": SELECT}, blocking=True)
    await hass.async_block_till_done()
    assert status(runtime)["selected_timeline_id"] is None
    assert brightness_pct(hass, "light.a") == 80


async def test_service_rejects_an_unknown_timeline(hass, config_entry, lights, hass_storage):
    runtime = await start(hass, config_entry, hass_storage)
    with pytest.raises(ServiceValidationError):
        await hass.services.async_call(
            "keyframe_lights", "select_timeline", {"entity_id": SELECT, "timeline": "Party"}, blocking=True
        )
    assert status(runtime)["selected_timeline_id"] is None


async def test_deleting_the_selected_timeline_falls_back_to_automatic(
    hass, config_entry, lights, hass_storage, noon, caplog
):
    caplog.set_level(logging.INFO, logger="custom_components.keyframe_lights")
    group = group_with_timelines()
    runtime = await start(hass, config_entry, hass_storage, group)
    await select(hass, "Standby")
    assert brightness_pct(hass, "light.a") == 20

    timelines = {k: v for k, v in group.timelines.items() if k != "standby"}
    issues = await runtime.async_save_group(replace(group, timelines=timelines))
    await hass.async_block_till_done()

    assert not [i for i in issues if i.severity == "error"]
    assert status(runtime)["selected_timeline_id"] is None
    assert status(runtime)["active_timeline_id"] == "all"
    assert brightness_pct(hass, "light.a") == 80
    assert lights["light.a"].last[1]["transition"] == 4.0
    assert "selected Timeline standby was deleted, back to Automatic" in caplog.text
    assert hass.states.get(SELECT).state == "Automatic"


async def test_selecting_does_not_fire_auto_on_or_arrival(hass, config_entry, lights, hass_storage, noon):
    """The new Timeline's already-reached keyframes are not events: an off group stays off."""
    group = group_with_timelines()
    standby = group.timelines["standby"]
    group = replace(
        group,
        timelines={
            **group.timelines,
            "standby": replace(standby, keyframes=(replace(standby.keyframes[0], auto_on=True),)),
        },
    )
    runtime = await start(hass, config_entry, hass_storage, group, on=False)
    await select(hass, "Standby")
    await settle(hass, noon, 60)
    assert status(runtime)["is_on"] is False
