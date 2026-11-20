"""Hold Policy release clocks (issue #62): a Manual Hold on a light, or on a whole Light
Group, ends by itself `hold_release_minutes` after it started (or after the last activity
on the held light). Each hold has its own clock; the controller (controller.py) decides
when these run and sends the commands. Times are tz-aware datetimes.
"""

from __future__ import annotations

from collections.abc import Iterable, Mapping
from datetime import datetime, timedelta

MIN_RELEASE_MINUTES = 1
MAX_RELEASE_MINUTES = 1440


def check_release_minutes(minutes: int) -> int:
    """The minutes as an int; ValueError unless 0 (never) or 1 to 1440."""
    if minutes != 0 and not MIN_RELEASE_MINUTES <= minutes <= MAX_RELEASE_MINUTES:
        raise ValueError(
            f"release minutes {minutes} is not 0 or {MIN_RELEASE_MINUTES} to {MAX_RELEASE_MINUTES}"
        )
    return int(minutes)


def starts_clock(minutes: int) -> bool:
    """0 means a Manual Hold never releases on its own."""
    return minutes > 0


def release_at(now: datetime, minutes: int) -> datetime:
    """When a hold started (or restarted by activity) at `now` releases."""
    return now + timedelta(minutes=minutes)


def is_due(release: datetime, now: datetime) -> bool:
    return now >= release


def due_keys(releases: Mapping[str, datetime], now: datetime) -> list[str]:
    """The keys (entity ids, or the group key) whose release time has come, sorted."""
    return sorted(key for key, release in releases.items() if is_due(release, now))


def earliest(releases: Iterable[datetime]) -> datetime | None:
    """The next release to wait for."""
    return min(releases, default=None)


def latest_release(releases: Iterable[datetime | None]) -> datetime | None:
    """When the whole Light Group is back on the Timeline: the latest release among the
    current holds. None when there are no holds, or when one of them has no clock (it
    never releases on its own, so neither does the group)."""
    times = list(releases)
    if not times or any(release is None for release in times):
        return None
    return max(times)
