"""A home location change that makes Yearly Spans overlap raises a Repairs issue."""

from __future__ import annotations

from dataclasses import replace
from datetime import time

import pytest
from homeassistant.core import HomeAssistant
from homeassistant.helpers import issue_registry as ir
from keyframe_helpers import GROUP_LIGHT, make_group, setup_integration, stored

from custom_components.keyframe_lights.const import DOMAIN, STORAGE_KEY
from custom_components.keyframe_lights.engine.model import Keyframe, KeyframeKind, SunEventKind, SunSpec

pytestmark = pytest.mark.usefixtures("panel_calls", "no_stagger", "noon")

ISSUE_ID = "timeline_overlap_living"


def sunrise_group(clock_after_sunrise: time = time(8, 0)):
    """Sunrise, then a Clock Keyframe. Fine in San Diego (latest sunrise ~07:10), but in
    Amsterdam the sun rises as late as ~08:50, so the Yearly Spans overlap."""
    group = make_group()
    keyframes = (
        Keyframe(id="k_sunrise", scene_id="night", kind=KeyframeKind.SOLAR, sun=SunSpec(event=SunEventKind.SUNRISE)),
        Keyframe(id="k_morning", scene_id="day", kind=KeyframeKind.CLOCK, clock_time=clock_after_sunrise),
        Keyframe(id="k_evening", scene_id="night", kind=KeyframeKind.CLOCK, clock_time=time(21, 0)),
    )
    return replace(group, timelines={"all": replace(group.timelines["all"], keyframes=keyframes)})


async def move_home(hass: HomeAssistant, latitude: float, longitude: float, time_zone: str) -> None:
    await hass.config.async_update(latitude=latitude, longitude=longitude, time_zone=time_zone)
    await hass.async_block_till_done()


async def test_location_change_raises_and_clears_issue(hass, config_entry, lights, hass_storage) -> None:
    san_diego = (hass.config.latitude, hass.config.longitude, hass.config.time_zone)
    runtime = await setup_integration(hass, config_entry)
    issues = await runtime.async_save_group(sunrise_group())
    assert [i for i in issues if i.severity == "error"] == []
    await hass.async_block_till_done()
    registry = ir.async_get(hass)
    assert registry.async_get_issue(DOMAIN, ISSUE_ID) is None

    await move_home(hass, 52.37, 4.89, "Europe/Amsterdam")
    issue = registry.async_get_issue(DOMAIN, ISSUE_ID)
    assert issue is not None
    assert issue.severity is ir.IssueSeverity.ERROR
    assert issue.translation_key == "timeline_overlap"
    assert issue.translation_placeholders["group"] == "Living room"
    assert issue.translation_placeholders["details"]
    # The runtime keeps going on Pinning meanwhile.
    assert hass.states.get(GROUP_LIGHT).attributes["previous_keyframe"] is not None

    await move_home(hass, *san_diego)
    assert registry.async_get_issue(DOMAIN, ISSUE_ID) is None


async def test_fixing_the_timeline_clears_the_issue(hass, config_entry, lights, hass_storage) -> None:
    runtime = await setup_integration(hass, config_entry)
    await runtime.async_save_group(sunrise_group())
    await move_home(hass, 52.37, 4.89, "Europe/Amsterdam")
    registry = ir.async_get(hass)
    assert registry.async_get_issue(DOMAIN, ISSUE_ID) is not None

    # The broken group cannot be re-saved as is; the fixed one can, and clears the issue.
    issues = await runtime.async_save_group(sunrise_group())
    assert any(i.code == "overlap" for i in issues)
    assert registry.async_get_issue(DOMAIN, ISSUE_ID) is not None
    issues = await runtime.async_save_group(sunrise_group(time(10, 0)))
    assert [i for i in issues if i.severity == "error"] == []
    assert registry.async_get_issue(DOMAIN, ISSUE_ID) is None


async def test_issue_raised_at_startup(hass, config_entry, lights, hass_storage) -> None:
    """The location may have changed while Keyframe Lights was not running."""
    await move_home(hass, 52.37, 4.89, "Europe/Amsterdam")
    hass_storage[STORAGE_KEY] = stored(sunrise_group())
    await setup_integration(hass, config_entry)
    assert ir.async_get(hass).async_get_issue(DOMAIN, ISSUE_ID) is not None


async def test_deleting_the_group_clears_the_issue(hass, config_entry, lights, hass_storage) -> None:
    await move_home(hass, 52.37, 4.89, "Europe/Amsterdam")
    hass_storage[STORAGE_KEY] = stored(sunrise_group())
    runtime = await setup_integration(hass, config_entry)
    await runtime.async_delete_group("living")
    assert ir.async_get(hass).async_get_issue(DOMAIN, ISSUE_ID) is None


