"""Timeline selection: which Timeline is the Light Group's Active Timeline."""

from __future__ import annotations

import voluptuous as vol
from homeassistant.components.select import SelectEntity
from homeassistant.core import HomeAssistant, callback
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers import entity_platform
from homeassistant.helpers.dispatcher import async_dispatcher_connect
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from . import KeyframeLightsConfigEntry
from .const import DOMAIN, SERVICE_SELECT_TIMELINE, SIGNAL_GROUP_ADDED
from .controller import GroupController
from .entity import KeyframeLightsEntity

AUTOMATIC = "Automatic"


async def async_setup_entry(
    hass: HomeAssistant,
    entry: KeyframeLightsConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    runtime = entry.runtime_data
    async_add_entities(TimelineSelect(controller) for controller in runtime.controllers.values())

    @callback
    def _group_added(group_id: str) -> None:
        async_add_entities([TimelineSelect(runtime.controllers[group_id])])

    entry.async_on_unload(async_dispatcher_connect(hass, SIGNAL_GROUP_ADDED, _group_added))

    entity_platform.async_get_current_platform().async_register_entity_service(
        SERVICE_SELECT_TIMELINE,
        {vol.Optional("timeline"): cv.string, vol.Optional("turn_on", default=False): cv.boolean},
        "async_select_timeline_service",
    )


class TimelineSelect(KeyframeLightsEntity, SelectEntity):
    """Automatic (the weekday assignment) or one of the group's Timelines, until changed."""

    _attr_translation_key = "timeline_selection"

    def __init__(self, controller: GroupController) -> None:
        super().__init__(controller, "timeline_selection")

    def _labels(self) -> dict[str, str | None]:
        """Option label -> Timeline id (None = Automatic). Timeline names that clash with
        another option get their id appended."""
        labels: dict[str, str | None] = {AUTOMATIC: None}
        for timeline in self.controller.group.timelines.values():
            label = timeline.name if timeline.name not in labels else f"{timeline.name} ({timeline.id})"
            labels[label] = timeline.id
        return labels

    @property
    def options(self) -> list[str]:
        return list(self._labels())

    @property
    def current_option(self) -> str:
        selected = self.controller.selected_timeline_id
        return next((label for label, id_ in self._labels().items() if id_ == selected), AUTOMATIC)

    async def async_select_option(self, option: str) -> None:
        await self.async_select_timeline_service(option)

    async def async_select_timeline_service(self, timeline: str | None = None, turn_on: bool = False) -> None:
        """Select a Timeline by option label or id; no timeline (or Automatic) clears the selection."""
        labels = self._labels()
        if timeline is None or timeline == AUTOMATIC:
            timeline_id = None
        elif timeline in labels:
            timeline_id = labels[timeline]
        elif timeline in self.controller.group.timelines:
            timeline_id = timeline
        else:
            raise ServiceValidationError(
                translation_domain=DOMAIN,
                translation_key="unknown_timeline",
                translation_placeholders={"timeline": timeline, "group": self.controller.group.name},
            )
        await self.controller.async_select_timeline(timeline_id, turn_on=turn_on, context=self._context)
