from datetime import date, datetime, timedelta, timezone

import pytest
from engine import evaluate, timeline
from engine.blend import blend_settings
from engine.easing import ease
from engine.model import (
    Capabilities,
    EasingCurve,
    Keyframe,
    KeyframeKind,
    LightGroup,
    LightSetting,
    Location,
    ResolvedKeyframe,
    Scene,
    Segment,
    Transition,
    TransitionKind,
)

TZ = timezone(timedelta(hours=2))
LOCATION = Location(latitude=52.37, longitude=4.9, elevation_m=0, time_zone="Europe/Amsterdam")
FULL = Capabilities(brightness=True, color_temp=True, color=True, min_kelvin=2000, max_kelvin=6500)

EVENING = Scene(
    id="evening", name="Evening", default=LightSetting(on=True, brightness=80, color_temp_kelvin=2700)
)
NIGHT = Scene(
    id="night",
    name="Night",
    default=LightSetting(on=True, brightness=20, color_temp_kelvin=2200),
    lights={"light.b": LightSetting(on=False)},
)
GROUP = LightGroup(
    id="living",
    name="Living room",
    lights=("light.a", "light.b", "light.c"),
    scenes={"evening": EVENING, "night": NIGHT},
)


def _at(hour, minute=0, day=19):
    return datetime(2026, 10, day, hour, minute, tzinfo=TZ)


def _segment(start, end, transition=None, previous_scene="evening", next_scene="night"):
    transition = transition or Transition()
    previous = Keyframe(id="k1", scene_id=previous_scene, kind=KeyframeKind.CLOCK, clock_time=start.time())
    arriving = Keyframe(
        id="k2", scene_id=next_scene, kind=KeyframeKind.CLOCK, clock_time=end.time(), transition=transition
    )
    return Segment(
        previous=ResolvedKeyframe(keyframe=previous, timeline_id="t", at=start),
        next=ResolvedKeyframe(keyframe=arriving, timeline_id="t", at=end),
    )


BLEND = _segment(_at(20), _at(22))
FADE = _segment(_at(20), _at(22), Transition(kind=TransitionKind.FADE, fade_minutes=10))


@pytest.mark.parametrize(
    ("now", "expected"),
    [
        (_at(20), 0.0),
        (_at(20, 30), 0.25),
        (_at(21), 0.5),
        (_at(21, 30), 0.75),
        (_at(22), 1.0),
        (_at(23), 1.0),
    ],
)
def test_blend_progress_spans_the_gap(now, expected):
    assert evaluate.transition_progress(BLEND, now) == pytest.approx(expected)


@pytest.mark.parametrize(
    ("now", "expected"),
    [
        (_at(20), 0.0),
        (_at(21), 0.0),
        (_at(21, 50), 0.0),
        (_at(21, 55), 0.5),
        (_at(21, 59), 0.9),
        (_at(22), 1.0),
    ],
)
def test_fade_holds_then_changes(now, expected):
    assert evaluate.transition_progress(FADE, now) == pytest.approx(expected)


def test_fade_longer_than_gap_is_clipped_to_gap():
    segment = _segment(_at(21, 50), _at(22), Transition(kind=TransitionKind.FADE, fade_minutes=60))
    assert evaluate.transition_progress(segment, _at(21, 50)) == 0.0
    assert evaluate.transition_progress(segment, _at(21, 55)) == pytest.approx(0.5)


def test_zero_minute_fade_is_a_step_at_the_keyframe():
    segment = _segment(_at(20), _at(22), Transition(kind=TransitionKind.FADE, fade_minutes=0))
    assert evaluate.transition_progress(segment, _at(21, 59)) == 0.0
    assert evaluate.transition_progress(segment, _at(22)) == 1.0


def test_progress_across_midnight():
    segment = _segment(_at(23), _at(1, day=20))
    assert evaluate.transition_progress(segment, _at(0, day=20)) == pytest.approx(0.5)


def test_frame_covers_every_light_and_blends():
    caps = {"light.a": FULL, "light.b": FULL}  # light.c missing -> Capabilities()
    frame = evaluate.frame_for_segment(GROUP, BLEND, _at(21), caps)
    assert frame.at == _at(21)
    assert frame.segment == BLEND
    assert frame.progress == pytest.approx(0.5)
    assert set(frame.lights) == {"light.a", "light.b", "light.c"}
    a = frame.lights["light.a"]
    assert a == blend_settings(
        LightSetting(on=True, brightness=80, color_temp_kelvin=2700),
        LightSetting(on=True, brightness=20, color_temp_kelvin=2200),
        0.5,
        FULL,
    )
    # light.b dims towards off, keeping its colour
    b = frame.lights["light.b"]
    assert b.on is True and b.brightness < a.brightness and b.color_temp_kelvin == 2700
    # light.c has default (brightness-only) capabilities: no colour
    c = frame.lights["light.c"]
    assert c.color_temp_kelvin is None and c.rgb_color is None and c.brightness == a.brightness


def test_frame_at_keyframe_is_the_arriving_scene():
    frame = evaluate.frame_for_segment(GROUP, BLEND, _at(22), {"light.a": FULL, "light.b": FULL})
    assert frame.lights["light.a"] == LightSetting(on=True, brightness=20, color_temp_kelvin=2200)
    assert frame.lights["light.b"].on is False


def test_frame_applies_arriving_keyframes_easing():
    curve = EasingCurve(preset="ease_in")
    segment = _segment(_at(20), _at(22), Transition(easing=curve))
    frame = evaluate.frame_for_segment(GROUP, segment, _at(20, 30), {"light.a": FULL})
    assert frame.progress == pytest.approx(ease(curve, 0.25))
    assert frame.progress < 0.25


def test_frame_during_fade_hold_is_previous_scene():
    frame = evaluate.frame_for_segment(GROUP, FADE, _at(21), {"light.a": FULL})
    assert frame.progress == 0
    assert frame.lights["light.a"] == LightSetting(on=True, brightness=80, color_temp_kelvin=2700)


def test_frame_with_missing_scene_holds_the_other():
    segment = _segment(_at(20), _at(22), next_scene="deleted")
    frame = evaluate.frame_for_segment(GROUP, segment, _at(21), {"light.a": FULL})
    assert frame.lights["light.a"] == LightSetting(on=True, brightness=80, color_temp_kelvin=2700)


def test_evaluate_group_uses_segment_at(monkeypatch):
    calls = []

    def fake_segment_at(group, now, location, override_id=None, override_day=None):
        calls.append((group.id, now, location, override_id, override_day))
        return BLEND

    monkeypatch.setattr(timeline, "segment_at", fake_segment_at)
    frame = evaluate.evaluate_group(
        GROUP, _at(21), LOCATION, {"light.a": FULL}, override_id="weekend", override_day=date(2026, 10, 19)
    )
    assert calls == [("living", _at(21), LOCATION, "weekend", date(2026, 10, 19))]
    assert frame == evaluate.frame_for_segment(GROUP, BLEND, _at(21), {"light.a": FULL})


def test_evaluate_group_without_keyframes_is_none(monkeypatch):
    monkeypatch.setattr(timeline, "segment_at", lambda *args, **kwargs: None)
    assert evaluate.evaluate_group(GROUP, _at(21), LOCATION, {}) is None
