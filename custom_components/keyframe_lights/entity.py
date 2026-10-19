"""Base entity: one device per Light Group, kept in sync with its controller."""

from __future__ import annotations

from homeassistant.core import callback
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.device_registry import DeviceEntryType, DeviceInfo
from homeassistant.helpers.dispatcher import async_dispatcher_connect
from homeassistant.helpers.entity import Entity

from .const import DOMAIN, SIGNAL_GROUP_REMOVED
from .controller import GroupController


class KeyframeLightsEntity(Entity):
    _attr_has_entity_name = True
    _attr_should_poll = False

    def __init__(self, controller: GroupController, unique_suffix: str | None = None) -> None:
        self.controller = controller
        self.group_id = controller.group.id
        self._attr_unique_id = self.group_id if unique_suffix is None else f"{self.group_id}_{unique_suffix}"
        self._attr_device_info = DeviceInfo(
            identifiers={(DOMAIN, self.group_id)},
            name=controller.group.name,
            manufacturer="Keyframe Lights",
            model="Light Group",
            entry_type=DeviceEntryType.SERVICE,
        )

    async def async_added_to_hass(self) -> None:
        await super().async_added_to_hass()
        self.async_on_remove(self.controller.async_add_listener(self.async_write_ha_state))
        self.async_on_remove(
            async_dispatcher_connect(self.hass, SIGNAL_GROUP_REMOVED, self._async_group_removed)
        )

    @callback
    def _async_group_removed(self, group_id: str) -> None:
        if group_id != self.group_id:
            return
        if self.registry_entry is not None:
            er.async_get(self.hass).async_remove(self.entity_id)
        else:
            self.hass.async_create_task(self.async_remove(force_remove=True))
