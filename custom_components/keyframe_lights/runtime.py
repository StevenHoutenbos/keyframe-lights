"""Runtime: owns the stored Config and one controller per Light Group.

This module's public surface (KeyframeLightsRuntime's public methods) is the
contract used by websocket_api.py and the entity platforms; see docs/plan.md.
"""

from __future__ import annotations

import logging
from collections.abc import Callable
from dataclasses import replace
from typing import Any

from homeassistant.components.light import (
    ATTR_MAX_COLOR_TEMP_KELVIN,
    ATTR_MIN_COLOR_TEMP_KELVIN,
    ATTR_SUPPORTED_COLOR_MODES,
    brightness_supported,
    color_supported,
    color_temp_supported,
)
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import EVENT_CORE_CONFIG_UPDATE
from homeassistant.core import CALLBACK_TYPE, Context, Event, HomeAssistant, callback
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import issue_registry as ir
from homeassistant.helpers.dispatcher import async_dispatcher_send
from homeassistant.helpers.storage import Store
from homeassistant.util import dt as dt_util

from .const import (
    DOMAIN,
    ISSUE_TIMELINE_OVERLAP,
    SIGNAL_GROUP_ADDED,
    SIGNAL_GROUP_REMOVED,
    STORAGE_KEY,
    STORAGE_VERSION,
)
from .controller import GroupController
from .engine import scene as scene_engine
from .engine import timeline
from .engine.model import Capabilities, Config, LightGroup, Location, ValidationIssue
from .manual_change import ContextOrigins
from .preview import PreviewManager

_LOGGER = logging.getLogger(__name__)

# Issue codes that a change of home location can introduce into a saved group.
_LOCATION_ISSUE_CODES = frozenset({"overlap", "order"})


class KeyframeLightsRuntime:
    """Stored in entry.runtime_data and hass.data[DOMAIN]."""

    def __init__(self, hass: HomeAssistant, entry: ConfigEntry) -> None:
        self.hass = hass
        self.entry = entry
        self._store: Store[dict[str, Any]] = Store(hass, STORAGE_VERSION, STORAGE_KEY)
        self._config = Config()
        self.controllers: dict[str, GroupController] = {}
        self.preview = PreviewManager(hass, self)
        # Where Manual Changes come from (automation, script, user, ...).
        self.origins = ContextOrigins(hass)
        self.origins.is_own_context = self.is_own_context
        self._status_listeners: list[Callable[[], None]] = []
        self._unsubs: list[CALLBACK_TYPE] = []
        self._started = False

    # --- lifecycle ---
    async def async_load(self) -> None:
        data = await self._store.async_load()
        self._config = Config.from_dict(data) if data else Config()
        for group in self._config.groups.values():
            self.controllers[group.id] = self._new_controller(group)
        self._remove_orphaned_devices()

    async def async_start(self) -> None:
        self._started = True
        self.origins.async_start()
        for controller in self.controllers.values():
            controller.async_start()
        self._unsubs.append(self.hass.bus.async_listen(EVENT_CORE_CONFIG_UPDATE, self._async_core_config_updated))
        # The location may have changed while we were not running.
        await self.async_check_location_issues()

    async def async_stop(self) -> None:
        self._started = False
        for unsub in self._unsubs:
            unsub()
        self._unsubs.clear()
        self.origins.async_stop()
        await self.preview.async_stop_all()
        for controller in self.controllers.values():
            controller.async_stop()

    # --- config ---
    @property
    def config(self) -> Config:
        return self._config

    @property
    def location(self) -> Location:
        config = self.hass.config
        return Location(
            latitude=config.latitude,
            longitude=config.longitude,
            elevation_m=float(config.elevation or 0),
            time_zone=config.time_zone,
        )

    def capabilities(self, entity_id: str) -> Capabilities:
        """From the light's current state attributes (supported_color_modes, min/max kelvin).

        HA keeps capability attributes on unavailable lights, so this also works for
        lights that are switched off at the wall. Read-only; safe from the executor.
        """
        state = self.hass.states.get(entity_id)
        if state is None or ATTR_SUPPORTED_COLOR_MODES not in state.attributes:
            return Capabilities()
        modes = state.attributes.get(ATTR_SUPPORTED_COLOR_MODES) or []
        has_ct = color_temp_supported(modes)
        return Capabilities(
            brightness=brightness_supported(modes),
            color_temp=has_ct,
            color=color_supported(modes),
            min_kelvin=state.attributes.get(ATTR_MIN_COLOR_TEMP_KELVIN) if has_ct else None,
            max_kelvin=state.attributes.get(ATTR_MAX_COLOR_TEMP_KELVIN) if has_ct else None,
        )

    def validate_group(self, group: LightGroup) -> list[ValidationIssue]:
        """engine validation for `group` as if saved into the current config.

        Read-only: websocket_api calls this from the executor.
        """
        merged = Config(groups={**self._config.groups, group.id: group}, version=self._config.version)
        year = dt_util.now().year
        issues = [i for i in timeline.validate_config(merged, self.location, year) if i.group_id == group.id]
        caps = {eid: self.capabilities(eid) for eid in group.lights}
        for scene in group.scenes.values():
            issues.extend(
                replace(issue, group_id=group.id) for issue in scene_engine.scene_capability_issues(scene, caps)
            )
        return issues

    async def async_save_group(self, group: LightGroup) -> list[ValidationIssue]:
        """Validate; if no error-severity issues, persist, (re)create entities and
        controller. Returns the issues either way."""
        issues = await self.hass.async_add_executor_job(self.validate_group, group)
        if any(issue.severity == "error" for issue in issues):
            return issues
        is_new = group.id not in self._config.groups
        self._config = replace(self._config, groups={**self._config.groups, group.id: group})
        await self._async_save()
        ir.async_delete_issue(self.hass, DOMAIN, _issue_id(group.id))
        if is_new:
            controller = self._new_controller(group)
            self.controllers[group.id] = controller
            self.preview.async_controller_added(controller)
            if self._started:
                controller.async_start()
            async_dispatcher_send(self.hass, SIGNAL_GROUP_ADDED, group.id)
        else:
            self.controllers[group.id].async_update_group(group)
            self._rename_device(group)
        self._async_notify_status()
        return issues

    async def async_delete_group(self, group_id: str) -> None:
        if group_id not in self._config.groups:
            return
        groups = dict(self._config.groups)
        del groups[group_id]
        self._config = replace(self._config, groups=groups)
        await self._async_save()
        if (controller := self.controllers.pop(group_id, None)) is not None:
            controller.async_stop()
        async_dispatcher_send(self.hass, SIGNAL_GROUP_REMOVED, group_id)
        device_registry = dr.async_get(self.hass)
        if (device := self._group_device(device_registry, group_id)) is not None:
            device_registry.async_remove_device(device.id)
        ir.async_delete_issue(self.hass, DOMAIN, _issue_id(group_id))
        self._async_notify_status()

    async def async_remove_store(self) -> None:
        """The config entry is being removed: drop the stored Config."""
        await self._store.async_remove()

    # --- status for the panel ---
    def status(self) -> dict[str, dict[str, Any]]:
        """group_id -> {is_on, paused, dimmer_position, displayed_brightness,
        manual_hold: {group: bool, lights: [entity_id]}, active_timeline_id,
        selected_timeline_id (None = Automatic),
        previous_keyframe_id, next_keyframe_id, previewing,
        hold_cause: ManualChangeRecord | None, held_light_causes: {entity_id: ManualChangeRecord},
        manual_changes: [ManualChangeRecord] (last 10, newest first)}."""
        return {group_id: controller.status() for group_id, controller in self.controllers.items()}

    async def async_release_hold(self, group_id: str, entity_id: str | None = None) -> None:
        """End a Light Group's Manual Hold, or only that light's; the Timeline takes control.
        Raises KeyError for an unknown group."""
        await self.controllers[group_id].async_release_hold(entity_id)

    async def async_select_timeline(
        self, group_id: str, timeline_id: str | None, turn_on: bool = False
    ) -> None:
        """Select a Timeline of a Light Group (None = Automatic). Raises KeyError for an
        unknown group or Timeline."""
        await self.controllers[group_id].async_select_timeline(timeline_id, turn_on=turn_on)

    def is_own_context(self, context: Context | None) -> bool:
        """True for Contexts of commands Keyframe Lights itself sent (or a Preview's)."""
        return any(controller.is_own_context(context) for controller in self.controllers.values())

    def async_subscribe_status(self, listener: Callable[[], None]) -> CALLBACK_TYPE:
        """Call listener whenever status() may have changed. Returns unsubscribe."""
        self._status_listeners.append(listener)

        @callback
        def _unsubscribe() -> None:
            if listener in self._status_listeners:
                self._status_listeners.remove(listener)

        return _unsubscribe

    # --- location / Repairs ---
    async def async_check_location_issues(self) -> None:
        """Revalidate every group against the current home location; raise or clear
        one Repairs issue per group. The runtime keeps running on Pinning meanwhile."""
        config, location, year = self._config, self.location, dt_util.now().year
        issues = await self.hass.async_add_executor_job(timeline.validate_config, config, location, year)
        for group in config.groups.values():
            problems = [
                issue
                for issue in issues
                if issue.group_id == group.id
                and issue.severity == "error"
                and issue.code in _LOCATION_ISSUE_CODES
            ]
            issue_id = _issue_id(group.id)
            if not problems:
                ir.async_delete_issue(self.hass, DOMAIN, issue_id)
                continue
            ir.async_create_issue(
                self.hass,
                DOMAIN,
                issue_id,
                is_fixable=False,
                is_persistent=False,
                severity=ir.IssueSeverity.ERROR,
                translation_key=ISSUE_TIMELINE_OVERLAP,
                translation_placeholders={
                    "group": group.name,
                    "details": "\n".join(f"- {issue.message}" for issue in problems),
                },
                data={"group_id": group.id},
            )

    async def _async_core_config_updated(self, _event: Event) -> None:
        await self.async_check_location_issues()
        for controller in self.controllers.values():
            controller.async_refresh()

    # --- internals ---
    def _new_controller(self, group: LightGroup) -> GroupController:
        controller = GroupController(self.hass, self, group)
        controller.async_add_listener(self._async_notify_status)
        return controller

    async def _async_save(self) -> None:
        await self._store.async_save(self._config.to_dict())

    @callback
    def _async_notify_status(self) -> None:
        for listener in list(self._status_listeners):
            listener()

    def _rename_device(self, group: LightGroup) -> None:
        device_registry = dr.async_get(self.hass)
        device = self._group_device(device_registry, group.id)
        if device is not None and device.name != group.name:
            device_registry.async_update_device(device.id, name=group.name)

    def _group_device(self, device_registry: dr.DeviceRegistry, group_id: str) -> dr.DeviceEntry | None:
        """The Light Group's device. HA 2026.10 deprecates async_get_device (identifiers
        are only unique per config entry); older releases lack its replacement."""
        identifier = (DOMAIN, group_id)
        if (by_identifier := getattr(device_registry, "async_get_device_by_identifier", None)) is not None:
            return by_identifier(identifier, self.entry.entry_id)
        return device_registry.async_get_device(identifiers={identifier})

    def _remove_orphaned_devices(self) -> None:
        """Devices of groups that no longer exist (e.g. config restored from backup)."""
        device_registry = dr.async_get(self.hass)
        for device in dr.async_entries_for_config_entry(device_registry, self.entry.entry_id):
            group_ids = {ident for domain, ident in device.identifiers if domain == DOMAIN}
            if group_ids and not group_ids & set(self._config.groups):
                device_registry.async_remove_device(device.id)


def _issue_id(group_id: str) -> str:
    return f"{ISSUE_TIMELINE_OVERLAP}_{group_id}"
