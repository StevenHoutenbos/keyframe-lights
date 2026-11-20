"""Scene Override (issue #60): the timer, the snapshot taken when it starts, and the plan
for putting everything back when it ends with restore.

Pure logic: the controller (controller.py) decides when these run and sends the
commands. Times are tz-aware datetimes.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from datetime import datetime, timedelta
from typing import Any

from .model import LightSetting

MIN_DURATION_S = 60.0
MAX_DURATION_S = 24 * 3600.0
DEFAULT_DURATION_S = 15 * 60.0
# Into the Scene, unless the call says otherwise.
DEFAULT_TRANSITION_S = 1.0
# Back to the Timeline (a Timeline selection uses a fixed 4 s too).
DEFAULT_RETURN_TRANSITION_S = 4.0


def check_duration(seconds: float) -> float:
    """The duration as a float; ValueError outside 1 min to 24 h."""
    if not MIN_DURATION_S <= seconds <= MAX_DURATION_S:
        raise ValueError(f"duration {seconds} s is outside {MIN_DURATION_S:g} s to {MAX_DURATION_S:g} s")
    return float(seconds)


def end_time(now: datetime, duration_s: float) -> datetime:
    return now + timedelta(seconds=duration_s)


def remaining_s(until: datetime, now: datetime) -> float:
    return max(0.0, (until - now).total_seconds())


def is_due(until: datetime, now: datetime) -> bool:
    return now >= until


@dataclass(frozen=True)
class OverrideSnapshot:
    """What the Light Group looked like when the first Scene Override started, and what
    the restore must bring back. Kept while the override runs (a replacing call keeps
    it), and stored with the Group Light's restore data."""

    scene_id: str  # the Scene applied now (a replacing call changes it)
    until: datetime
    return_transition: float
    was_on: bool
    dimmer_position: float
    held_group: bool = False
    held_lights: tuple[str, ...] = ()
    hold_cause: dict[str, Any] | None = None
    held_light_causes: dict[str, dict[str, Any]] = field(default_factory=dict)
    # Each member light's state when the override started (only lights that were
    # reachable then; the restore sends these back to held lights).
    saved: dict[str, LightSetting] = field(default_factory=dict)

    def to_dict(self) -> dict[str, Any]:
        return {
            "scene_id": self.scene_id,
            "until": self.until.isoformat(),
            "return_transition": self.return_transition,
            "was_on": self.was_on,
            "dimmer_position": self.dimmer_position,
            "held_group": self.held_group,
            "held_lights": list(self.held_lights),
            "hold_cause": self.hold_cause,
            "held_light_causes": {eid: dict(record) for eid, record in self.held_light_causes.items()},
            "saved": {eid: setting.to_dict() for eid, setting in self.saved.items()},
        }

    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> OverrideSnapshot:
        return cls(
            scene_id=data["scene_id"],
            until=datetime.fromisoformat(data["until"]),
            return_transition=float(data.get("return_transition", DEFAULT_RETURN_TRANSITION_S)),
            was_on=bool(data.get("was_on", False)),
            dimmer_position=float(data.get("dimmer_position", 0.0)),
            held_group=bool(data.get("held_group", False)),
            held_lights=tuple(data.get("held_lights", ())),
            hold_cause=data.get("hold_cause") if isinstance(data.get("hold_cause"), dict) else None,
            held_light_causes={
                eid: record
                for eid, record in (data.get("held_light_causes") or {}).items()
                if isinstance(record, dict)
            },
            saved={
                eid: LightSetting.from_dict(setting) for eid, setting in (data.get("saved") or {}).items()
            },
        )


@dataclass(frozen=True)
class RestorePlan:
    """What the restore does, per light. Lights not listed (unavailable ones that rejoin
    the Timeline) are picked up when they return."""

    switch_off: tuple[str, ...] = ()  # the group was off: switched off again
    timeline: tuple[str, ...] = ()  # follow the Timeline at its frame for now
    saved: dict[str, LightSetting] = field(default_factory=dict)  # held: saved state sent now
    held: tuple[str, ...] = ()  # on Manual Hold again (sent now or deferred)
    deferred: tuple[str, ...] = ()  # held and unavailable: saved state sent when it returns


def plan_restore(
    snapshot: OverrideSnapshot, members: tuple[str, ...], available: frozenset[str] | set[str]
) -> RestorePlan:
    """Plan for ending with restore. `members` are the Light Group's lights in order,
    `available` the ones that can take a command now."""
    if not snapshot.was_on:
        return RestorePlan(switch_off=tuple(eid for eid in members if eid in available))
    group_held = snapshot.held_group
    timeline: list[str] = []
    saved: dict[str, LightSetting] = {}
    held: list[str] = []
    deferred: list[str] = []
    for eid in members:
        if not (group_held or eid in snapshot.held_lights):
            if eid in available:
                timeline.append(eid)
            continue
        held.append(eid)
        setting = snapshot.saved.get(eid)
        if setting is None:
            continue
        if eid in available:
            saved[eid] = setting
        else:
            deferred.append(eid)
    return RestorePlan(timeline=tuple(timeline), saved=saved, held=tuple(held), deferred=tuple(deferred))
