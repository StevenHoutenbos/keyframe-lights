"""Group Light: the single light entity representing a Light Group."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Any

import voluptuous as vol
from homeassistant.components.light import (
    ATTR_BRIGHTNESS,
    ATTR_TRANSITION,
    ColorMode,
    LightEntity,
    LightEntityFeature,
)
from homeassistant.const import STATE_ON
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers import entity_platform
from homeassistant.helpers.dispatcher import async_dispatcher_connect
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback
from homeassistant.helpers.restore_state import ExtraStoredData, RestoreEntity

from . import KeyframeLightsConfigEntry
from .const import SERVICE_APPLY_SCENE, SERVICE_RESET, SIGNAL_GROUP_ADDED
from .controller import GroupController, RestoreData
from .engine import override as override_engine
from .entity import KeyframeLightsEntity


async def async_setup_entry(
    hass: HomeAssistant,
    entry: KeyframeLightsConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    runtime = entry.runtime_data
    async_add_entities(GroupLight(controller) for controller in runtime.controllers.values())

    @callback
    def _group_added(group_id: str) -> None:
        async_add_entities([GroupLight(runtime.controllers[group_id])])

    entry.async_on_unload(async_dispatcher_connect(hass, SIGNAL_GROUP_ADDED, _group_added))

    platform = entity_platform.async_get_current_platform()
    platform.async_register_entity_service(SERVICE_RESET, None, "async_reset_service")
    platform.async_register_entity_service(
        SERVICE_APPLY_SCENE,
        {
            vol.Required("scene"): cv.string,
            vol.Optional("duration", default=override_engine.DEFAULT_DURATION_S): vol.All(
                vol.Coerce(float),
                vol.Range(min=override_engine.MIN_DURATION_S, max=override_engine.MAX_DURATION_S),
            ),
            vol.Optional("transition", default=override_engine.DEFAULT_TRANSITION_S): vol.All(
                vol.Coerce(float), vol.Range(min=0, max=3600)
            ),
            vol.Optional("return_transition", default=override_engine.DEFAULT_RETURN_TRANSITION_S): vol.All(
                vol.Coerce(float), vol.Range(min=0, max=3600)
            ),
        },
        "async_apply_scene_service",
    )


@dataclass
class GroupLightExtraData(ExtraStoredData):
    data: RestoreData

    def as_dict(self) -> dict[str, Any]:
        return self.data.as_dict()


class GroupLight(KeyframeLightsEntity, LightEntity, RestoreEntity):
    """Switching or dimming this is how people manually adjust the Light Group."""

    _attr_name = None  # the device (Light Group) name
    _attr_color_mode = ColorMode.BRIGHTNESS
    _attr_supported_color_modes = {ColorMode.BRIGHTNESS}
    _attr_supported_features = LightEntityFeature.TRANSITION

    def __init__(self, controller: GroupController) -> None:
        super().__init__(controller)

    async def async_added_to_hass(self) -> None:
        await super().async_added_to_hass()
        extra = await self.async_get_last_extra_data()
        if extra is not None:
            self.controller.async_restore(RestoreData.from_dict(extra.as_dict()))
        elif (last := await self.async_get_last_state()) is not None:
            self.controller.async_restore(RestoreData(is_on=last.state == STATE_ON))

    @property
    def extra_restore_state_data(self) -> GroupLightExtraData:
        return GroupLightExtraData(self.controller.restore_data())

    @property
    def is_on(self) -> bool:
        return self.controller.is_on

    @property
    def brightness(self) -> int | None:
        if not self.controller.is_on:
            return None
        shown = self.controller.displayed_brightness
        if shown is None:
            return None
        return max(0, min(255, round(shown * 255 / 100)))

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        c = self.controller
        return {
            "active_timeline": c.active_timeline_id,
            "previous_keyframe": c.previous_keyframe_id,
            "next_keyframe": c.next_keyframe_id,
            "manual_hold": c.held_group,
            "held_lights": sorted(c.held_lights),
            "paused": c.paused,
            "previewing": c.previewing,
            "manual_hold_cause": c.manual_hold_cause,
            # For the Lovelace card.
            "active_timeline_name": c.active_timeline_name,
            "selected_timeline": c.selected_timeline_name,
            "dimmer_position": c.dimmer.position,
            "next_keyframe_at": c.next_keyframe_at.isoformat() if c.next_keyframe_at else None,
            "next_keyframe_scene": c.next_keyframe_scene_name,
            "manual_hold_source": (c.hold_record or {}).get("source"),
            "manual_hold_source_name": (c.hold_record or {}).get("source_name"),
            "manual_hold_at": (c.hold_record or {}).get("at"),
            # When the whole group is back on the Timeline by itself (#62); null if it never is.
            "manual_hold_until": c.manual_hold_until.isoformat() if c.manual_hold_until else None,
            # For the Lovelace card and automations (Scene Override).
            "scene_override": c.scene_override_name,
            "scene_override_until": c.scene_override_until.isoformat() if c.scene_override_until else None,
        }

    async def async_reset_service(self) -> None:
        """Back to the Timeline: ends Manual Holds and resets the Dimmer Level. With a
        Scene Override running, ends it with restore instead."""
        await self.controller.async_reset()

    async def async_apply_scene_service(
        self, scene: str, duration: float, transition: float, return_transition: float
    ) -> None:
        """Show a Scene for `duration` seconds, then restore (Scene Override)."""
        await self.controller.async_apply_scene(
            self.controller.scene_id_for(scene),
            duration,
            transition,
            return_transition,
            context=self._context,
        )

    async def async_turn_on(self, **kwargs: Any) -> None:
        brightness = kwargs.get(ATTR_BRIGHTNESS)
        await self.controller.async_turn_on(
            brightness_pct=None if brightness is None else brightness / 255 * 100,
            transition=kwargs.get(ATTR_TRANSITION),
            context=self._context,
        )

    async def async_turn_off(self, **kwargs: Any) -> None:
        await self.controller.async_turn_off(transition=kwargs.get(ATTR_TRANSITION), context=self._context)
