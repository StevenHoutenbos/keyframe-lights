"""Hold Policy release clocks (issue #62): minutes bounds, release times, expiry, the
latest release among current holds, and the restart arithmetic."""

from __future__ import annotations

from datetime import datetime, timedelta, timezone

import pytest
from engine import hold

START = datetime(2026, 10, 19, 12, 0, 0, tzinfo=timezone(timedelta(hours=1)))


# --- minutes ----------------------------------------------------------------------


@pytest.mark.parametrize("minutes", [0, 1, 12, 1440])
def test_zero_and_one_to_1440_minutes_are_accepted(minutes: int) -> None:
    assert hold.check_release_minutes(minutes) == minutes


@pytest.mark.parametrize("minutes", [-1, 1441, 100000])
def test_minutes_outside_zero_or_one_to_1440_are_rejected(minutes: int) -> None:
    with pytest.raises(ValueError):
        hold.check_release_minutes(minutes)


def test_zero_means_the_hold_never_releases() -> None:
    assert hold.starts_clock(0) is False
    assert hold.starts_clock(1) is True


# --- clocks -------------------------------------------------------------------------


def test_release_is_the_hold_start_plus_the_minutes() -> None:
    assert hold.release_at(START, 12) == START + timedelta(minutes=12)


def test_restarting_the_clock_moves_the_release_to_now_plus_the_minutes() -> None:
    first = hold.release_at(START, 5)
    restarted = hold.release_at(START + timedelta(minutes=4), 5)
    assert first == START + timedelta(minutes=5)
    assert restarted == START + timedelta(minutes=9)


def test_due_at_and_after_the_release_time_only() -> None:
    release = START + timedelta(minutes=5)
    assert hold.is_due(release, release - timedelta(seconds=1)) is False
    assert hold.is_due(release, release) is True
    assert hold.is_due(release, release + timedelta(hours=1)) is True


def test_due_keys_lists_only_the_holds_whose_time_has_come_in_key_order() -> None:
    releases = {
        "light.b": START + timedelta(minutes=2),
        "light.a": START + timedelta(minutes=1),
        "light.c": START + timedelta(minutes=9),
    }
    assert hold.due_keys(releases, START + timedelta(minutes=2)) == ["light.a", "light.b"]
    assert hold.due_keys(releases, START) == []
    assert hold.due_keys({}, START) == []


def test_earliest_release_is_the_next_one_to_wait_for() -> None:
    assert hold.earliest([]) is None
    times = [START + timedelta(minutes=7), START + timedelta(minutes=3)]
    assert hold.earliest(times) == START + timedelta(minutes=3)


# --- latest of the current holds ------------------------------------------------------


def test_latest_release_is_the_latest_of_the_holds() -> None:
    times = [START + timedelta(minutes=7), START + timedelta(minutes=3)]
    assert hold.latest_release(times) == START + timedelta(minutes=7)


def test_no_holds_means_no_latest_release() -> None:
    assert hold.latest_release([]) is None


def test_a_hold_without_a_clock_means_the_group_never_comes_back_on_its_own() -> None:
    """Whole group back on the Timeline only when every hold has ended."""
    assert hold.latest_release([START + timedelta(minutes=3), None]) is None
