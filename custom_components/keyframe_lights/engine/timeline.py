"""Placing keyframes on real days, Active Timeline selection, validation and Pinning."""

from __future__ import annotations

from datetime import date, datetime

from .model import Config, LightGroup, Location, ResolvedKeyframe, Segment, Timeline, ValidationIssue


def active_timeline(group: LightGroup, day: date, override_id: str | None = None) -> Timeline | None:
    """The Timeline assigned to day's weekday, or `override_id` when given and present."""
    raise NotImplementedError


def resolve_keyframes(timeline: Timeline, day: date, location: Location) -> list[ResolvedKeyframe]:
    """Keyframes of `timeline` placed on `day`, in Timeline order.

    Clock Keyframes at their clock_time; Solar Keyframes via solar.solar_keyframe_time.
    If a Solar Keyframe would cross a neighbour (overlapping Yearly Spans slipped
    through, e.g. after a location change), apply Pinning: hold it one minute next
    to that neighbour and mark it pinned. Clock Keyframes never move.
    """
    raise NotImplementedError


def segment_at(
    group: LightGroup,
    now: datetime,
    location: Location,
    override_id: str | None = None,
    override_day: date | None = None,
) -> Segment | None:
    """The Segment containing `now` (tz-aware). Looks at yesterday's/tomorrow's Active
    Timelines so Transitions cross midnight. `override_id` applies only to
    `override_day` (the day it was selected). None if the group has no keyframes."""
    raise NotImplementedError


def validate_timeline(timeline: Timeline, group: LightGroup, location: Location, year: int) -> list[ValidationIssue]:
    """Errors: no_keyframes, unknown_scene, invalid_keyframe (missing clock_time/sun,
    bad elevation/compression), order and overlap (Yearly Spans, in Timeline order,
    must be strictly increasing and non-overlapping within one day)."""
    raise NotImplementedError


def validate_group(group: LightGroup, location: Location, year: int) -> list[ValidationIssue]:
    """All Timelines, plus weekday_gap / weekday_overlap (each weekday covered exactly once)."""
    raise NotImplementedError


def validate_config(config: Config, location: Location, year: int) -> list[ValidationIssue]:
    """All groups, plus light_in_two_groups."""
    raise NotImplementedError
