"""Timeline Pause: on = the Timeline drives the Light Group, off = paused."""

from __future__ import annotations

from typing import Any

from homeassistant.components.switch import SwitchEntity
from homeassistant.const import STATE_OFF
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.dispatcher import async_dispatcher_connect
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback
from homeassistant.helpers.restore_state import RestoreEntity

from . import KeyframeLightsConfigEntry
from .const import SIGNAL_GROUP_ADDED
from .controller import GroupController
from .entity import KeyframeLightsEntity


async def async_setup_entry(
    hass: HomeAssistant,
    entry: KeyframeLightsConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    runtime = entry.runtime_data
    async_add_entities(TimelinePauseSwitch(controller) for controller in runtime.controllers.values())

    @callback
    def _group_added(group_id: str) -> None:
        async_add_entities([TimelinePauseSwitch(runtime.controllers[group_id])])

    entry.async_on_unload(async_dispatcher_connect(hass, SIGNAL_GROUP_ADDED, _group_added))


class TimelinePauseSwitch(KeyframeLightsEntity, SwitchEntity, RestoreEntity):
    """Stops the Timeline driving the group entirely (e.g. while nobody is home)."""

    _attr_translation_key = "timeline_pause"

    def __init__(self, controller: GroupController) -> None:
        super().__init__(controller, "timeline")

    async def async_added_to_hass(self) -> None:
        await super().async_added_to_hass()
        if (last := await self.async_get_last_state()) is not None:
            self.controller.async_restore(paused=last.state == STATE_OFF)

    @property
    def is_on(self) -> bool:
        return not self.controller.paused

    async def async_turn_on(self, **kwargs: Any) -> None:
        await self.controller.async_set_paused(False)

    async def async_turn_off(self, **kwargs: Any) -> None:
        await self.controller.async_set_paused(True)
