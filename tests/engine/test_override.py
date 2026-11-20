"""Scene Override (issue #60): timer maths, duration bounds, the snapshot round trip and
the restore plan."""

from __future__ import annotations

from datetime import datetime, timedelta, timezone

import pytest
from engine import override
from engine.model import LightSetting

START = datetime(2026, 10, 19, 12, 0, 0, tzinfo=timezone(timedelta(hours=1)))
DAY = LightSetting(on=True, brightness=80.0, color_temp_kelvin=4000)
DIM = LightSetting(on=True, brightness=14.9, color_temp_kelvin=4000)


def snapshot(**kwargs) -> override.OverrideSnapshot:
    fields = {
        "scene_id": "bright",
        "until": START + timedelta(minutes=15),
        "return_transition": 4.0,
        "was_on": True,
        "dimmer_position": 0.0,
        "saved": {"light.a": DIM, "light.b": DAY},
    }
    fields.update(kwargs)
    return override.OverrideSnapshot(**fields)


# --- timer maths and duration bounds -------------------------------------------


def test_defaults_match_the_issue() -> None:
    assert override.DEFAULT_DURATION_S == 15 * 60
    assert override.DEFAULT_TRANSITION_S == 1.0
    assert override.DEFAULT_RETURN_TRANSITION_S == 4.0
    assert override.MIN_DURATION_S == 60
    assert override.MAX_DURATION_S == 24 * 3600


def test_end_time_and_remaining() -> None:
    until = override.end_time(START, 900)
    assert until == START + timedelta(minutes=15)
    assert override.remaining_s(until, START) == 900
    assert override.remaining_s(until, START + timedelta(minutes=14, seconds=30)) == 30


def test_remaining_is_never_negative() -> None:
    until = START + timedelta(seconds=10)
    assert override.remaining_s(until, START + timedelta(hours=1)) == 0.0


def test_due_exactly_at_the_end_time() -> None:
    until = START + timedelta(minutes=1)
    assert not override.is_due(until, until - timedelta(microseconds=1))
    assert override.is_due(until, until)
    assert override.is_due(until, until + timedelta(seconds=1))


@pytest.mark.parametrize("seconds", [60, 900, 86400, 60.5])
def test_duration_within_bounds_is_accepted(seconds: float) -> None:
    assert override.check_duration(seconds) == seconds


@pytest.mark.parametrize("seconds", [0, 1, 59, 59.9, 86400.1, 86401, -60])
def test_duration_outside_bounds_is_rejected(seconds: float) -> None:
    with pytest.raises(ValueError):
        override.check_duration(seconds)


# --- snapshot round trip -------------------------------------------------------


def test_snapshot_round_trips_through_dict() -> None:
    original = snapshot(
        was_on=True,
        dimmer_position=-0.25,
        held_group=False,
        held_lights=("light.a",),
        hold_cause={"source": "device", "at": "2026-10-19T11:59:00+01:00"},
        held_light_causes={"light.a": {"source": "device", "summary": "x"}},
    )
    data = original.to_dict()
    assert data["until"] == "2026-10-19T12:15:00+01:00"
    assert override.OverrideSnapshot.from_dict(data) == original


def test_snapshot_round_trip_keeps_saved_states() -> None:
    original = snapshot()
    restored = override.OverrideSnapshot.from_dict(original.to_dict())
    assert restored.saved == {"light.a": DIM, "light.b": DAY}
    assert restored.held_lights == ()


# --- restore plan ----------------------------------------------------------------


MEMBERS = ("light.a", "light.b")


def test_group_that_was_off_is_switched_off_again() -> None:
    plan = override.plan_restore(snapshot(was_on=False), MEMBERS, frozenset(MEMBERS))
    assert plan.switch_off == MEMBERS
    assert plan.timeline == ()
    assert plan.saved == {}
    assert plan.held == ()


def test_following_lights_rejoin_the_timeline() -> None:
    plan = override.plan_restore(snapshot(), MEMBERS, frozenset(MEMBERS))
    assert plan.switch_off == ()
    assert plan.timeline == MEMBERS
    assert plan.saved == {}
    assert plan.held == ()


def test_held_light_gets_its_saved_state_and_stays_held() -> None:
    plan = override.plan_restore(snapshot(held_lights=("light.a",)), MEMBERS, frozenset(MEMBERS))
    assert plan.timeline == ("light.b",)
    assert plan.saved == {"light.a": DIM}
    assert plan.held == ("light.a",)
    assert plan.deferred == ()


def test_held_group_gets_every_members_saved_state() -> None:
    plan = override.plan_restore(snapshot(held_group=True), MEMBERS, frozenset(MEMBERS))
    assert plan.timeline == ()
    assert plan.saved == {"light.a": DIM, "light.b": DAY}
    assert plan.held == MEMBERS


def test_unavailable_held_light_is_deferred_with_its_saved_state() -> None:
    plan = override.plan_restore(snapshot(held_lights=("light.a",)), MEMBERS, frozenset({"light.b"}))
    assert plan.saved == {}
    assert plan.deferred == ("light.a",)
    assert plan.held == ("light.a",)
    assert plan.timeline == ("light.b",)


def test_unavailable_following_light_is_left_for_its_return() -> None:
    plan = override.plan_restore(snapshot(), MEMBERS, frozenset({"light.b"}))
    assert plan.timeline == ("light.b",)
    assert plan.deferred == ()
    assert plan.held == ()


def test_held_light_without_saved_state_stays_held_and_is_not_deferred() -> None:
    plan = override.plan_restore(snapshot(held_lights=("light.a",), saved={}), MEMBERS, frozenset(MEMBERS))
    assert plan.saved == {}
    assert plan.deferred == ()
    assert plan.held == ("light.a",)
