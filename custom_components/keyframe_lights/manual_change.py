"""What caused a Manual Change: its source, resolved from the Home Assistant Context.

A Manual Change arrives as a member light's state_changed event carrying a Context.
ContextOrigins remembers, for recent Contexts, what started them (an automation, a
script, a service call, a user) by listening to automation_triggered, script_started
and call_service. resolve() walks the change's Context and its parent_id chain,
newest first; the first level with a user or an automation/script decides. A change
whose Context nobody announced and that carries no user came from outside Home
Assistant (the light itself, its app or bridge, a switch paired to it): "device".

ManualChangeRecord is the panel/status contract (docs/plan.md ▸ Runtime behaviour).
"""

from __future__ import annotations

from collections import OrderedDict
from collections.abc import Callable
from dataclasses import dataclass
from datetime import datetime, timedelta
from typing import Any

from homeassistant.const import ATTR_DOMAIN, ATTR_ENTITY_ID, ATTR_NAME, ATTR_SERVICE, EVENT_CALL_SERVICE
from homeassistant.core import CALLBACK_TYPE, Context, Event, HomeAssistant, callback
from homeassistant.util import dt as dt_util

from .engine.model import LightSetting

EVENT_AUTOMATION_TRIGGERED = "automation_triggered"
EVENT_SCRIPT_STARTED = "script_started"

# Context origins remembered: at most this many, for at most this long.
MAX_ORIGINS = 500
ORIGIN_MAX_AGE = timedelta(minutes=15)
# How many parent_id hops resolve() follows from the change's own Context.
MAX_PARENT_LEVELS = 4
# Manual Changes kept per Light Group (newest first).
MAX_MANUAL_CHANGES = 10

SOURCE_USER = "user"
SOURCE_AUTOMATION = "automation"
SOURCE_SCRIPT = "script"
SOURCE_SERVICE = "service"
SOURCE_DEVICE = "device"


@dataclass
class _Origin:
    seen: datetime
    parent_id: str | None = None
    user_id: str | None = None
    kind: str | None = None  # SOURCE_AUTOMATION / SOURCE_SCRIPT
    name: str | None = None
    entity_id: str | None = None
    service: str | None = None  # the first service called with this Context


@dataclass(frozen=True)
class Source:
    source: str
    source_name: str | None = None
    source_entity_id: str | None = None
    service: str | None = None
    user_id: str | None = None


class ContextOrigins:
    """A bounded map Context id -> what started it. Owned by the runtime."""

    def __init__(self, hass: HomeAssistant) -> None:
        self.hass = hass
        self._origins: OrderedDict[str, _Origin] = OrderedDict()
        self._unsubs: list[CALLBACK_TYPE] = []
        # Contexts of our own service calls are never a Manual Change; not remembered.
        self.is_own_context: Callable[[Context], bool] = lambda _context: False

    @callback
    def async_start(self) -> None:
        if self._unsubs:
            return
        bus = self.hass.bus
        self._unsubs = [
            bus.async_listen(EVENT_AUTOMATION_TRIGGERED, self._async_automation),
            bus.async_listen(EVENT_SCRIPT_STARTED, self._async_script),
            bus.async_listen(EVENT_CALL_SERVICE, self._async_service),
        ]

    @callback
    def async_stop(self) -> None:
        for unsub in self._unsubs:
            unsub()
        self._unsubs = []

    def _entry(self, context: Context) -> _Origin:
        now = dt_util.utcnow()
        entry = self._origins.get(context.id)
        if entry is None:
            entry = _Origin(seen=now, parent_id=context.parent_id, user_id=context.user_id)
            self._origins[context.id] = entry
            self._prune(now)
        elif entry.user_id is None:
            entry.user_id = context.user_id
        return entry

    def _prune(self, now: datetime) -> None:
        while len(self._origins) > MAX_ORIGINS:
            self._origins.popitem(last=False)
        while self._origins:
            oldest = next(iter(self._origins.values()))
            if now - oldest.seen <= ORIGIN_MAX_AGE:
                break
            self._origins.popitem(last=False)

    def _set_kind(self, event: Event, kind: str) -> None:
        entry = self._entry(event.context)
        if entry.kind is None:  # e.g. a script started by an automation: the automation
            entry.kind = kind
            entry.name = event.data.get(ATTR_NAME)
            entry.entity_id = event.data.get(ATTR_ENTITY_ID)

    @callback
    def _async_automation(self, event: Event) -> None:
        self._set_kind(event, SOURCE_AUTOMATION)

    @callback
    def _async_script(self, event: Event) -> None:
        self._set_kind(event, SOURCE_SCRIPT)

    @callback
    def _async_service(self, event: Event) -> None:
        if self.is_own_context(event.context):
            return
        entry = self._entry(event.context)
        if entry.service is None:
            entry.service = f"{event.data.get(ATTR_DOMAIN)}.{event.data.get(ATTR_SERVICE)}"

    def resolve(self, context: Context | None) -> Source:
        """The source of a change made with `context`."""
        if context is None:
            return Source(SOURCE_DEVICE)
        service: str | None = None
        context_id: str | None = context.id
        parent_id = context.parent_id
        user_id = context.user_id
        for _level in range(MAX_PARENT_LEVELS + 1):
            entry = self._origins.get(context_id) if context_id is not None else None
            if entry is not None:
                service = service or entry.service
                user_id = user_id or entry.user_id
                parent_id = parent_id or entry.parent_id
            if user_id:
                return Source(SOURCE_USER, service=service, user_id=user_id)
            if entry is not None and entry.kind is not None:
                return Source(entry.kind, entry.name, entry.entity_id, service)
            if parent_id is None:
                break
            context_id, parent_id, user_id = parent_id, None, None
        if service is not None:
            return Source(SOURCE_SERVICE, service, service=service)
        return Source(SOURCE_DEVICE)


async def async_user_name(hass: HomeAssistant, user_id: str | None) -> str | None:
    if user_id is None:
        return None
    user = await hass.auth.async_get_user(user_id)
    return None if user is None else user.name


def describe(setting: LightSetting) -> list[str]:
    """Display parts of a Light Setting: ["77 %", "3831 K"], or ["off"]."""
    if not setting.on:
        return ["off"]
    parts = []
    if setting.brightness is not None:
        parts.append(f"{round(setting.brightness)} %")
    if setting.color_temp_kelvin is not None:
        parts.append(f"{round(setting.color_temp_kelvin)} K")
    elif setting.rgb_color is not None:
        r, g, b = setting.rgb_color
        parts.append(f"rgb {r}, {g}, {b}")
    return parts or ["on"]


def describe_source(source: Source, source_name: str | None) -> str:
    """Who made a change, to follow a verb: "by automation 'Hue Dimmer Remote'",
    "by Steven via light.turn_on", "outside Home Assistant (device or app)"."""
    if source.source == SOURCE_USER:
        who = f"by {source_name or 'a user'}"
        if source.service:
            who += f" via {source.service}"
        return who
    if source.source in (SOURCE_AUTOMATION, SOURCE_SCRIPT):
        return f"by {source.source} '{source_name or source.source_entity_id or 'unknown'}'"
    if source.source == SOURCE_SERVICE:
        return f"by a {source.service} service call"
    return "outside Home Assistant (device or app)"


def summary(
    light_name: str,
    source: Source,
    source_name: str | None,
    at: datetime,
    expected: LightSetting,
    observed: LightSetting,
) -> str:
    """e.g. "Bedroom night stand changed by automation 'Hue Dimmer Remote' at 11:26:03
    — expected 77 % · 3831 K, got 15 %"."""
    who = describe_source(source, source_name)
    wanted = describe(expected)
    got = describe(observed)
    if got != ["off"] and wanted != ["off"]:
        # Only what differs: "expected 77 % · 3831 K, got 15 %".
        got = [part for part in got if part not in wanted] or got
    clock = dt_util.as_local(at).strftime("%H:%M:%S")
    return f"{light_name} changed {who} at {clock} — expected {' · '.join(wanted)}, got {' · '.join(got)}"


def manual_change_record(
    *,
    entity_id: str,
    light_name: str,
    at: datetime,
    policy: str,
    source: Source,
    source_name: str | None,
    context_id: str,
    expected: LightSetting,
    observed: LightSetting,
    in_flight: bool,
) -> dict[str, Any]:
    """A ManualChangeRecord (JSON-ready; also what the Group Light persists)."""
    name = source.service if source.source == SOURCE_SERVICE else source_name
    return {
        "entity_id": entity_id,
        "light_name": light_name,
        "at": dt_util.as_local(at).isoformat(timespec="seconds"),
        "policy": policy,
        "source": source.source,
        "source_name": name,
        "source_entity_id": source.source_entity_id,
        "service": source.service,
        "context_id": context_id,
        "expected": expected.to_dict(),
        "observed": observed.to_dict(),
        "in_flight": in_flight,
        "summary": summary(light_name, source, name, at, expected, observed),
    }
