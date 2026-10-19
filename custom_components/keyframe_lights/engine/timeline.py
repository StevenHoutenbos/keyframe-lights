"""Placing keyframes on real days, Active Timeline selection, validation and Pinning.

Keyframe times are local clock (wall) times of Location.time_zone, and moments are
compared on that wall clock, so a keyframe in the hour skipped by a DST change
is simply passed when the clock jumps over it.
"""

from __future__ import annotations

from collections import defaultdict
from datetime import date, datetime, timedelta
from itertools import pairwise
from zoneinfo import ZoneInfo

from . import solar
from .model import (
    Config,
    Keyframe,
    KeyframeKind,
    LightGroup,
    Location,
    ResolvedKeyframe,
    Segment,
    SunEventKind,
    Timeline,
    ValidationIssue,
)

DAY_MINUTES = 1440
PIN_GAP_MINUTES = 1.0  # how far from its neighbour a pinned Solar Keyframe is held
# How many days segment_at looks back/ahead for a day with keyframes (one full week + 1).
_SEARCH_DAYS = 8
_WEEKDAY_NAMES = ("Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday")


def active_timeline(group: LightGroup, day: date, override_id: str | None = None) -> Timeline | None:
    """The Timeline assigned to day's weekday, or `override_id` when given and present."""
    if override_id is not None and override_id in group.timelines:
        return group.timelines[override_id]
    weekday = day.weekday()
    return next((t for t in group.timelines.values() if weekday in t.weekdays), None)


def _desired_minutes(keyframe: Keyframe, day: date, location: Location) -> float | None:
    """Unpinned time of `keyframe` on `day`, or None if it can't be placed (invalid keyframe)."""
    if keyframe.kind is KeyframeKind.CLOCK:
        return None if keyframe.clock_time is None else solar.minutes_of(keyframe.clock_time)
    if keyframe.sun is None:
        return None
    try:
        return solar.solar_keyframe_minutes(keyframe.sun, day, location)
    except ValueError:
        return None


def _pin(placed: list[tuple[Keyframe, float]]) -> list[tuple[float, bool]]:
    """Pinning: (minutes, pinned) per keyframe, keeping Timeline order strictly increasing.

    Clock Keyframes never move. A Solar Keyframe that would reach or cross its previous
    neighbour, or the next Clock Keyframe (leaving room for the Solar Keyframes in
    between), is held PIN_GAP_MINUTES next to it. Midnight acts as a neighbour on both
    ends, so every Solar Keyframe stays within its own day.
    """
    count = len(placed)
    # Upper bound per Solar Keyframe: next Clock Keyframe (or midnight) minus one gap per step.
    upper = [0.0] * count
    bound, steps = float(DAY_MINUTES), 0
    for i in range(count - 1, -1, -1):
        keyframe, minutes = placed[i]
        if keyframe.kind is KeyframeKind.CLOCK:
            bound, steps = minutes, 0
            continue
        steps += 1
        upper[i] = bound - steps * PIN_GAP_MINUTES

    result: list[tuple[float, bool]] = []
    previous = -PIN_GAP_MINUTES  # virtual neighbour so the first keyframe is held at 00:00
    for i, (keyframe, minutes) in enumerate(placed):
        if keyframe.kind is KeyframeKind.CLOCK:
            result.append((minutes, False))
        else:
            held = min(max(minutes, previous + PIN_GAP_MINUTES), upper[i])
            result.append((held, abs(held - minutes) > 1e-6))
        previous = result[-1][0]
    return result


def resolve_keyframes(timeline: Timeline, day: date, location: Location) -> list[ResolvedKeyframe]:
    """Keyframes of `timeline` placed on `day`, in Timeline order.

    Clock Keyframes at their clock_time; Solar Keyframes via solar.solar_keyframe_time.
    If a Solar Keyframe would cross a neighbour (overlapping Yearly Spans slipped
    through, e.g. after a location change), apply Pinning: hold it one minute next
    to that neighbour and mark it pinned. Clock Keyframes never move.

    Keyframes that cannot be placed at all (invalid_keyframe) are left out.
    """
    tz = ZoneInfo(location.time_zone)
    placed: list[tuple[Keyframe, float]] = []
    for keyframe in timeline.keyframes:
        minutes = _desired_minutes(keyframe, day, location)
        if minutes is not None:
            placed.append((keyframe, minutes))
    return [
        ResolvedKeyframe(
            keyframe=keyframe,
            timeline_id=timeline.id,
            at=solar.local_datetime(day, minutes, tz),
            pinned=pinned,
        )
        for (keyframe, _), (minutes, pinned) in zip(placed, _pin(placed), strict=True)
    ]


def _day_keyframes(
    group: LightGroup, day: date, location: Location, override_id: str | None, override_day: date
) -> list[ResolvedKeyframe]:
    timeline = active_timeline(group, day, override_id if day == override_day else None)
    return [] if timeline is None else resolve_keyframes(timeline, day, location)


def segment_at(
    group: LightGroup,
    now: datetime,
    location: Location,
    override_id: str | None = None,
    override_day: date | None = None,
) -> Segment | None:
    """The Segment containing `now` (tz-aware). Looks at yesterday's/tomorrow's Active
    Timelines so Transitions cross midnight. `override_id` applies only to
    `override_day` (the day it was selected). None if the group has no keyframes.

    override_day defaults to today when override_id is given without it. Days without
    keyframes are skipped, looking up to a week back/ahead.
    """
    tz = ZoneInfo(location.time_zone)
    wall_now = now.astimezone(tz).replace(tzinfo=None)
    today = wall_now.date()
    if override_day is None:
        override_day = today

    def wall(resolved: ResolvedKeyframe) -> datetime:
        return resolved.at.replace(tzinfo=None)

    def keyframes_on(offset: int) -> list[ResolvedKeyframe]:
        return _day_keyframes(group, today + timedelta(days=offset), location, override_id, override_day)

    todays = keyframes_on(0)
    earlier = [k for k in todays if wall(k) <= wall_now]
    later = [k for k in todays if wall(k) > wall_now]
    previous = earlier[-1] if earlier else None
    following = later[0] if later else None
    for offset in range(1, _SEARCH_DAYS + 1):
        if previous is None and (day := keyframes_on(-offset)):
            previous = day[-1]
        if following is None and (day := keyframes_on(offset)):
            following = day[0]
        if previous is not None and following is not None:
            return Segment(previous=previous, next=following)
    return None


# --- Validation ---------------------------------------------------------------


def _fmt(minutes: float) -> str:
    day, rest = divmod(round(minutes), DAY_MINUTES)
    text = f"{rest // 60:02d}:{rest % 60:02d}"
    return text if day == 0 else f"{text} ({day:+d} day)"


def _fmt_span(span: tuple[float, float]) -> str:
    if round(span[0]) == round(span[1]):
        return _fmt(span[0])
    return f"{_fmt(span[0])}–{_fmt(span[1])}"


def _keyframe_problem(keyframe: Keyframe) -> str | None:
    """Why `keyframe` is malformed, or None. (Whether its Sun Event occurs is checked later.)"""
    if keyframe.kind is KeyframeKind.CLOCK:
        return "has no clock time" if keyframe.clock_time is None else None
    sun = keyframe.sun
    if sun is None:
        return "has no Sun Event"
    if sun.event is SunEventKind.ELEVATION:
        if sun.elevation is None:
            return "has no elevation for its Sun Event"
        if not -90.0 <= sun.elevation <= 90.0:
            return f"has elevation {sun.elevation:g}°, outside -90..90°"
        if sun.direction is None:
            return "has no direction (rising/setting) for its Sun Event"
    if not 0.0 <= sun.compression <= 100.0:
        return f"has Compression {sun.compression:g} %, outside 0..100 %"
    clamp = sun.clamp
    if clamp and clamp.earliest is not None and clamp.latest is not None and clamp.earliest > clamp.latest:
        return "has a Clamp Window whose earliest time is after its latest time"
    return None


def _yearly_span(keyframe: Keyframe, location: Location, year: int) -> tuple[float, float]:
    if keyframe.kind is KeyframeKind.CLOCK:
        assert keyframe.clock_time is not None
        minutes = solar.minutes_of(keyframe.clock_time)
        return (minutes, minutes)
    assert keyframe.sun is not None
    return solar.yearly_span(keyframe.sun, location, year)


def validate_timeline(
    timeline: Timeline, group: LightGroup, location: Location, year: int
) -> list[ValidationIssue]:
    """Errors: no_keyframes, unknown_scene, invalid_keyframe (missing clock_time/sun,
    bad elevation/compression), order and overlap (Yearly Spans, in Timeline order,
    must be strictly increasing and non-overlapping within one day).

    Also invalid_keyframe: a Clamp Window with earliest after latest, or a Sun Event
    that never occurs at `location`. A Yearly Span reaching past midnight is an overlap.
    Consecutive pairs are checked; keyframes that are invalid are skipped.
    """

    def issue(code: str, message: str, *keyframe_ids: str, scene_id: str | None = None) -> ValidationIssue:
        return ValidationIssue(
            code=code,
            message=f"Timeline '{timeline.name}': {message}",
            group_id=group.id,
            timeline_id=timeline.id,
            keyframe_ids=keyframe_ids,
            scene_id=scene_id,
        )

    if not timeline.keyframes:
        return [issue("no_keyframes", "has no keyframes")]

    position = {keyframe.id: index for index, keyframe in enumerate(timeline.keyframes, start=1)}

    def name(keyframe: Keyframe) -> str:
        """How the panel names a keyframe: "Solar Keyframe 2 'Evening'". Ids are random."""
        kind = "Clock Keyframe" if keyframe.kind is KeyframeKind.CLOCK else "Solar Keyframe"
        scene = group.scenes.get(keyframe.scene_id)
        label = f"{kind} {position[keyframe.id]}"
        return label if scene is None or not scene.name else f"{label} '{scene.name}'"

    issues: list[ValidationIssue] = []
    spans: list[tuple[Keyframe, tuple[float, float]]] = []
    for keyframe in timeline.keyframes:
        if keyframe.scene_id not in group.scenes:
            issues.append(
                issue(
                    "unknown_scene",
                    f"{name(keyframe)} uses an unknown Scene",
                    keyframe.id,
                    scene_id=keyframe.scene_id,
                )
            )
        problem = _keyframe_problem(keyframe)
        if problem is None:
            try:
                spans.append((keyframe, _yearly_span(keyframe, location, year)))
            except ValueError:
                problem = "uses a Sun Event that never occurs at this location"
        if problem is not None:
            issues.append(issue("invalid_keyframe", f"{name(keyframe)} {problem}", keyframe.id))

    for keyframe, span in spans:
        if span[0] < 0 or span[1] >= DAY_MINUTES:
            issues.append(
                issue(
                    "overlap",
                    f"Yearly Span of {name(keyframe)} ({_fmt_span(span)}) crosses midnight",
                    keyframe.id,
                )
            )
    for (first, first_span), (second, second_span) in pairwise(spans):
        ids = (first.id, second.id)
        if second_span[1] < first_span[0]:
            message = (
                f"{name(second)} ({_fmt_span(second_span)}) always falls before "
                f"{name(first)} ({_fmt_span(first_span)}), which precedes it in the Timeline"
            )
            issues.append(issue("order", message, *ids))
        elif second_span[0] <= first_span[1]:
            message = (
                f"Yearly Spans of {name(first)} ({_fmt_span(first_span)}) and "
                f"{name(second)} ({_fmt_span(second_span)}) overlap"
            )
            issues.append(issue("overlap", message, *ids))
    return issues


def validate_group(group: LightGroup, location: Location, year: int) -> list[ValidationIssue]:
    """All Timelines, plus weekday_gap / weekday_overlap (each weekday covered exactly once)."""
    issues: list[ValidationIssue] = []
    for timeline in group.timelines.values():
        issues.extend(validate_timeline(timeline, group, location, year))

    covering: dict[int, list[Timeline]] = defaultdict(list)
    for timeline in group.timelines.values():
        for weekday in sorted(timeline.weekdays):
            covering[weekday].append(timeline)

    missing = [_WEEKDAY_NAMES[d] for d in range(7) if not covering[d]]
    if missing:
        issues.append(
            ValidationIssue(
                code="weekday_gap",
                message=f"No Timeline is assigned to {', '.join(missing)}",
                group_id=group.id,
            )
        )
    for weekday in range(7):
        if len(covering[weekday]) > 1:
            names = ", ".join(f"'{t.name}'" for t in covering[weekday])
            issues.append(
                ValidationIssue(
                    code="weekday_overlap",
                    message=f"{_WEEKDAY_NAMES[weekday]} is assigned to more than one Timeline: {names}",
                    group_id=group.id,
                    timeline_id=covering[weekday][1].id,
                )
            )
    return issues


def validate_config(config: Config, location: Location, year: int) -> list[ValidationIssue]:
    """All groups, plus light_in_two_groups.

    light_in_two_groups is reported once per Light Group the light is in, so each
    group's editor shows it.
    """
    issues: list[ValidationIssue] = []
    owners: dict[str, list[LightGroup]] = defaultdict(list)
    for group in config.groups.values():
        issues.extend(validate_group(group, location, year))
        for entity_id in dict.fromkeys(group.lights):
            owners[entity_id].append(group)

    for entity_id, groups in owners.items():
        if len(groups) < 2:
            continue
        for group in groups:
            others = ", ".join(f"'{g.name}'" for g in groups if g is not group)
            issues.append(
                ValidationIssue(
                    code="light_in_two_groups",
                    message=f"{entity_id} is also in Light Group {others}",
                    group_id=group.id,
                    entity_id=entity_id,
                )
            )
    return issues
