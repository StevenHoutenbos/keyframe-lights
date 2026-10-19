from datetime import UTC, date, datetime, time, timedelta
from zoneinfo import ZoneInfo

import pytest

from engine.model import (
    ClampWindow,
    Config,
    Direction,
    Keyframe,
    KeyframeKind,
    LightGroup,
    Location,
    Scene,
    SunEventKind,
    SunSpec,
    Timeline,
)
from engine.solar import solar_keyframe_time, sun_event_time
from engine.timeline import (
    active_timeline,
    resolve_keyframes,
    segment_at,
    validate_config,
    validate_group,
    validate_timeline,
)

AMSTERDAM = Location(latitude=52.3676, longitude=4.9041, elevation_m=0, time_zone="Europe/Amsterdam")
OSLO = Location(latitude=59.9139, longitude=10.7522, elevation_m=0, time_zone="Europe/Oslo")
TZ = ZoneInfo("Europe/Amsterdam")

WEEKDAYS = frozenset({0, 1, 2, 3, 4})
WEEKEND = frozenset({5, 6})
EVERY_DAY = frozenset(range(7))

FRIDAY = date(2026, 10, 23)
SATURDAY = date(2026, 10, 24)
WINTER_FRIDAY = date(2026, 12, 18)
SUMMER_FRIDAY = date(2026, 6, 19)


def clock(kid: str, at: str, scene: str = "day") -> Keyframe:
    return Keyframe(id=kid, scene_id=scene, kind=KeyframeKind.CLOCK, clock_time=time.fromisoformat(at))


def solar(kid: str, event: SunEventKind = SunEventKind.SUNRISE, scene: str = "day", **sun) -> Keyframe:
    return Keyframe(id=kid, scene_id=scene, kind=KeyframeKind.SOLAR, sun=SunSpec(event=event, **sun))


def timeline(tid: str, weekdays: frozenset[int], *keyframes: Keyframe) -> Timeline:
    return Timeline(id=tid, name=tid.title(), weekdays=weekdays, keyframes=keyframes)


def group(*timelines: Timeline, gid: str = "living", lights: tuple[str, ...] = ("light.a",)) -> LightGroup:
    scenes = {sid: Scene(id=sid, name=sid.title()) for sid in ("day", "night", "work")}
    return LightGroup(
        id=gid, name=gid.title(), lights=lights, scenes=scenes, timelines={t.id: t for t in timelines}
    )


def local(day: date, at: str) -> datetime:
    return datetime.combine(day, time.fromisoformat(at), tzinfo=TZ)


def ids(resolved) -> list[str]:
    return [r.keyframe.id for r in resolved]


def codes(issues) -> list[str]:
    return [i.code for i in issues]


WEEKDAY_TL = timeline("weekday", WEEKDAYS, clock("wd_morning", "07:00"), clock("wd_night", "22:00", "night"))
WEEKEND_TL = timeline("weekend", WEEKEND, clock("we_morning", "09:00"), clock("we_night", "23:30", "night"))
PARTY_TL = timeline("party", frozenset(), clock("p_evening", "20:00"), clock("p_late", "23:55", "night"))


# --- active_timeline ----------------------------------------------------------------


def test_active_timeline_by_weekday():
    g = group(WEEKDAY_TL, WEEKEND_TL)
    assert active_timeline(g, FRIDAY) is WEEKDAY_TL
    assert active_timeline(g, SATURDAY) is WEEKEND_TL


def test_active_timeline_override_wins_when_present():
    g = group(WEEKDAY_TL, WEEKEND_TL, PARTY_TL)
    assert active_timeline(g, FRIDAY, "party") is PARTY_TL
    assert active_timeline(g, FRIDAY, "missing") is WEEKDAY_TL


def test_active_timeline_none_when_weekday_unassigned():
    assert active_timeline(group(WEEKDAY_TL), SATURDAY) is None
    assert active_timeline(group(), FRIDAY) is None


# --- resolve_keyframes ----------------------------------------------------------------


def test_resolve_places_clock_and_solar_keyframes_in_order():
    tl = timeline(
        "t",
        EVERY_DAY,
        clock("early", "05:00"),
        solar("rise"),
        solar("set", SunEventKind.SUNSET, offset_minutes=-30),
        clock("late", "23:00"),
    )
    resolved = resolve_keyframes(tl, FRIDAY, AMSTERDAM)
    assert ids(resolved) == ["early", "rise", "set", "late"]
    assert resolved[0].at == local(FRIDAY, "05:00")
    assert resolved[1].at == solar_keyframe_time(tl.keyframes[1].sun, FRIDAY, AMSTERDAM)
    assert resolved[2].at == solar_keyframe_time(tl.keyframes[2].sun, FRIDAY, AMSTERDAM)
    assert all(r.timeline_id == "t" and not r.pinned for r in resolved)
    assert all(r.at.tzinfo == TZ for r in resolved)
    assert [r.at for r in resolved] == sorted(r.at for r in resolved)


def test_wake_at_sunrise_is_pinned_before_work_at_8_in_winter():
    tl = timeline("t", EVERY_DAY, solar("wake"), clock("work", "08:00", "work"))
    winter = resolve_keyframes(tl, WINTER_FRIDAY, AMSTERDAM)
    assert sun_event_time(tl.keyframes[0].sun, WINTER_FRIDAY, AMSTERDAM).time() > time(8, 0)
    assert winter[0].at == local(WINTER_FRIDAY, "07:59")
    assert winter[0].pinned
    assert winter[1].at == local(WINTER_FRIDAY, "08:00")
    assert not winter[1].pinned  # Clock Keyframes never move

    summer = resolve_keyframes(tl, SUMMER_FRIDAY, AMSTERDAM)
    assert not summer[0].pinned
    assert summer[0].at.time() < time(6, 0)


def test_solar_keyframe_pinned_after_previous_clock_keyframe():
    tl = timeline("t", EVERY_DAY, clock("work", "08:00", "work"), solar("wake"), clock("noon", "12:00"))
    resolved = resolve_keyframes(tl, WINTER_FRIDAY, AMSTERDAM)
    assert not resolved[1].pinned  # 08:46 is after 08:00 anyway
    summer = resolve_keyframes(tl, SUMMER_FRIDAY, AMSTERDAM)
    assert summer[1].at == local(SUMMER_FRIDAY, "08:01")
    assert summer[1].pinned


def test_consecutive_solar_keyframes_are_pinned_in_a_chain():
    tl = timeline(
        "t",
        EVERY_DAY,
        solar("dawn", SunEventKind.DAWN),
        solar("rise"),
        solar("rise_plus", offset_minutes=30),
        clock("work", "08:00", "work"),
    )
    resolved = resolve_keyframes(tl, WINTER_FRIDAY, AMSTERDAM)
    assert [r.at for r in resolved] == [
        local(WINTER_FRIDAY, "07:57"),
        local(WINTER_FRIDAY, "07:58"),
        local(WINTER_FRIDAY, "07:59"),
        local(WINTER_FRIDAY, "08:00"),
    ]
    assert [r.pinned for r in resolved] == [True, True, True, False]


def test_solar_keyframe_that_would_cross_the_previous_solar_keyframe_is_held_after_it():
    # "sunrise + 2h" first, then plain sunrise: the second would fall before the first.
    tl = timeline("t", EVERY_DAY, solar("late_rise", offset_minutes=120), solar("rise"))
    first, second = resolve_keyframes(tl, FRIDAY, AMSTERDAM)
    assert not first.pinned
    assert second.pinned
    assert second.at == first.at + timedelta(minutes=1)


def test_pinning_keeps_solar_keyframes_within_the_day():
    tl = timeline(
        "t",
        EVERY_DAY,
        solar("too_early", SunEventKind.DAWN, offset_minutes=-600),
        clock("noon", "12:00"),
        solar("too_late", SunEventKind.DUSK, offset_minutes=600),
    )
    resolved = resolve_keyframes(tl, FRIDAY, AMSTERDAM)
    assert resolved[0].at == local(FRIDAY, "00:00") and resolved[0].pinned
    assert resolved[2].at == local(FRIDAY, "23:59") and resolved[2].pinned


def test_dusk_after_midnight_is_pinned_to_the_end_of_its_day():
    tl = timeline("t", EVERY_DAY, clock("evening", "20:00"), solar("dusk", SunEventKind.DUSK))
    day = date(2026, 6, 21)  # Oslo: civil dusk falls after midnight
    assert solar_keyframe_time(tl.keyframes[1].sun, day, OSLO).date() == day + timedelta(days=1)
    resolved = resolve_keyframes(tl, day, OSLO)
    assert resolved[1].at == datetime.combine(day, time(23, 59), tzinfo=ZoneInfo("Europe/Oslo"))
    assert resolved[1].pinned


def test_resolve_skips_keyframes_that_cannot_be_placed():
    broken_clock = Keyframe(id="broken", scene_id="day", kind=KeyframeKind.CLOCK)
    broken_solar = Keyframe(id="no_sun", scene_id="day", kind=KeyframeKind.SOLAR)
    unreachable = solar("high", SunEventKind.ELEVATION, elevation=80, direction=Direction.RISING)
    tl = timeline(
        "t", EVERY_DAY, clock("a", "07:00"), broken_clock, broken_solar, unreachable, clock("b", "09:00")
    )
    assert ids(resolve_keyframes(tl, FRIDAY, AMSTERDAM)) == ["a", "b"]


def test_resolve_on_dst_change_day_uses_local_clock():
    day = date(2026, 10, 25)
    tl = timeline("t", EVERY_DAY, clock("a", "01:30"), clock("b", "04:00"), solar("fixed", compression=0))
    resolved = resolve_keyframes(tl, day, AMSTERDAM)
    assert resolved[0].at.utcoffset() == timedelta(hours=2)
    assert resolved[1].at.utcoffset() == timedelta(hours=1)
    assert resolved[2].at.time() == resolve_keyframes(tl, FRIDAY, AMSTERDAM)[2].at.time()


# --- segment_at ---------------------------------------------------------------------


def test_segment_between_two_keyframes_of_today():
    g = group(WEEKDAY_TL, WEEKEND_TL)
    seg = segment_at(g, local(FRIDAY, "12:00"), AMSTERDAM)
    assert seg.previous.keyframe.id == "wd_morning"
    assert seg.next.keyframe.id == "wd_night"
    assert seg.previous.at == local(FRIDAY, "07:00")


def test_segment_at_exactly_a_keyframe_starts_there():
    g = group(WEEKDAY_TL, WEEKEND_TL)
    seg = segment_at(g, local(FRIDAY, "22:00"), AMSTERDAM)
    assert seg.previous.keyframe.id == "wd_night"
    assert seg.next.keyframe.id == "we_morning"


def test_friday_to_saturday_midnight_crossing():
    g = group(WEEKDAY_TL, WEEKEND_TL)
    for now in (local(FRIDAY, "23:00"), local(SATURDAY, "00:30"), local(SATURDAY, "08:59")):
        seg = segment_at(g, now, AMSTERDAM)
        assert seg.previous.keyframe.id == "wd_night"
        assert seg.previous.at == local(FRIDAY, "22:00")
        assert seg.previous.timeline_id == "weekday"
        assert seg.next.keyframe.id == "we_morning"
        assert seg.next.at == local(SATURDAY, "09:00")
        assert seg.next.timeline_id == "weekend"
        assert seg.previous.at <= now < seg.next.at


def test_before_first_keyframe_previous_is_yesterdays_last():
    g = group(WEEKDAY_TL, WEEKEND_TL)
    monday = date(2026, 10, 26)
    seg = segment_at(g, local(monday, "06:00"), AMSTERDAM)
    assert seg.previous.keyframe.id == "we_night"
    assert seg.previous.at == local(monday - timedelta(days=1), "23:30")
    assert seg.next.keyframe.id == "wd_morning"


def test_segment_accepts_now_in_another_time_zone():
    g = group(WEEKDAY_TL, WEEKEND_TL)
    now = local(FRIDAY, "23:00").astimezone(UTC)  # 21:00 UTC
    seg = segment_at(g, now, AMSTERDAM)
    assert seg.previous.keyframe.id == "wd_night"
    assert seg.next.keyframe.id == "we_morning"


def test_override_applies_only_on_its_day():
    g = group(WEEKDAY_TL, WEEKEND_TL, PARTY_TL)
    seg = segment_at(g, local(FRIDAY, "21:00"), AMSTERDAM, "party", FRIDAY)
    assert (seg.previous.keyframe.id, seg.next.keyframe.id) == ("p_evening", "p_late")

    # After midnight Saturday's own Timeline is back, coming from the override's last keyframe.
    seg = segment_at(g, local(SATURDAY, "02:00"), AMSTERDAM, "party", FRIDAY)
    assert seg.previous.keyframe.id == "p_late"
    assert seg.previous.timeline_id == "party"
    assert seg.next.keyframe.id == "we_morning"

    # The evening before, the next keyframe is already the override's first one...
    seg = segment_at(g, local(date(2026, 10, 22), "23:00"), AMSTERDAM, "party", FRIDAY)
    assert (seg.previous.keyframe.id, seg.next.keyframe.id) == ("wd_night", "p_evening")
    assert seg.next.at == local(FRIDAY, "20:00")

    # ...but on other days the override has no effect.
    seg = segment_at(g, local(date(2026, 10, 30), "21:00"), AMSTERDAM, "party", FRIDAY)
    assert (seg.previous.keyframe.id, seg.next.keyframe.id) == ("wd_morning", "wd_night")


def test_override_without_a_day_applies_to_today():
    g = group(WEEKDAY_TL, WEEKEND_TL, PARTY_TL)
    seg = segment_at(g, local(FRIDAY, "21:00"), AMSTERDAM, "party")
    assert seg.previous.keyframe.id == "p_evening"


def test_days_without_keyframes_are_skipped():
    g = group(timeline("weekday", WEEKDAYS, clock("a", "07:00"), clock("b", "22:00")))
    seg = segment_at(g, local(SATURDAY, "12:00"), AMSTERDAM)
    assert seg.previous.at == local(FRIDAY, "22:00")
    assert seg.next.at == local(date(2026, 10, 26), "07:00")


def test_single_keyframe_segment_spans_a_whole_day():
    g = group(timeline("all", EVERY_DAY, clock("only", "07:00")))
    seg = segment_at(g, local(FRIDAY, "12:00"), AMSTERDAM)
    assert seg.previous.at == local(FRIDAY, "07:00")
    assert seg.next.at == local(SATURDAY, "07:00")


def test_segment_none_without_keyframes():
    assert segment_at(group(), local(FRIDAY, "12:00"), AMSTERDAM) is None
    assert segment_at(group(timeline("empty", EVERY_DAY)), local(FRIDAY, "12:00"), AMSTERDAM) is None


def test_segment_with_solar_keyframes_follows_the_sun():
    g = group(timeline("all", EVERY_DAY, solar("rise"), solar("set", SunEventKind.SUNSET)))
    sunrise = sun_event_time(SunSpec(event=SunEventKind.SUNRISE), FRIDAY, AMSTERDAM)
    seg = segment_at(g, sunrise + timedelta(minutes=5), AMSTERDAM)
    assert seg.previous.keyframe.id == "rise"
    assert seg.next.keyframe.id == "set"
    seg = segment_at(g, sunrise - timedelta(minutes=5), AMSTERDAM)
    assert seg.previous.keyframe.id == "set"
    assert seg.previous.at.date() == FRIDAY - timedelta(days=1)


# --- validation ---------------------------------------------------------------------


def test_valid_timeline_has_no_issues():
    tl = timeline(
        "t",
        EVERY_DAY,
        clock("night_end", "05:00", "night"),
        solar("wake", clamp=ClampWindow(earliest=time(5, 30), latest=time(7, 30))),
        clock("work", "08:00", "work"),
        solar("evening", SunEventKind.SUNSET, compression=0),
        clock("night", "23:00", "night"),
    )
    assert validate_timeline(tl, group(tl), AMSTERDAM, 2026) == []


def test_wake_at_sunrise_overlaps_work_at_8():
    tl = timeline("t", EVERY_DAY, solar("wake"), clock("work", "08:00", "work"))
    issues = validate_timeline(tl, group(tl), AMSTERDAM, 2026)
    assert codes(issues) == ["overlap"]
    issue = issues[0]
    assert issue.severity == "error"
    assert issue.keyframe_ids == ("wake", "work")
    assert (issue.group_id, issue.timeline_id) == ("living", "t")
    assert "08:00" in issue.message


def test_messages_name_keyframes_like_the_panel_not_by_id():
    """Regression: messages (shown in the panel and in Repairs) used the random keyframe
    ids, e.g. 'keyframe h101qc3vtw'."""
    tl = timeline(
        "t", EVERY_DAY, solar("x7f3k2", scene="night"), clock("q9d0ab", "08:00", "work"), clock("z1", "09:00", "gone")
    )
    messages = [i.message for i in validate_timeline(tl, group(tl), AMSTERDAM, 2026)]
    assert any("Solar Keyframe 1 'Night'" in m and "Clock Keyframe 2 'Work'" in m for m in messages)
    assert any("Clock Keyframe 3 uses an unknown Scene" in m for m in messages)
    assert not any(kid in m for m in messages for kid in ("x7f3k2", "q9d0ab"))


def test_touching_yearly_spans_count_as_overlap():
    tl = timeline("t", EVERY_DAY, solar("wake", clamp=ClampWindow(latest=time(8, 0))), clock("work", "08:00"))
    assert codes(validate_timeline(tl, group(tl), AMSTERDAM, 2026)) == ["overlap"]
    tl = timeline("t", EVERY_DAY, clock("a", "08:00"), clock("b", "08:00"))
    assert codes(validate_timeline(tl, group(tl), AMSTERDAM, 2026)) == ["overlap"]


def test_out_of_order_keyframes():
    tl = timeline("t", EVERY_DAY, clock("late", "21:00"), clock("early", "07:00"))
    issues = validate_timeline(tl, group(tl), AMSTERDAM, 2026)
    assert codes(issues) == ["order"]
    assert issues[0].keyframe_ids == ("late", "early")
    tl = timeline("t", EVERY_DAY, solar("set", SunEventKind.SUNSET), solar("rise"))
    assert codes(validate_timeline(tl, group(tl), AMSTERDAM, 2026)) == ["order"]


def test_yearly_span_crossing_midnight_is_an_overlap():
    tl = timeline("t", EVERY_DAY, clock("a", "12:00"), solar("dusk", SunEventKind.DUSK))
    issues = validate_timeline(tl, group(tl), OSLO, 2026)
    assert codes(issues) == ["overlap"]
    assert issues[0].keyframe_ids == ("dusk",)
    clamped = timeline(
        "t",
        EVERY_DAY,
        clock("a", "12:00"),
        solar("dusk", SunEventKind.DUSK, clamp=ClampWindow(latest=time(23, 30))),
    )
    assert validate_timeline(clamped, group(clamped), OSLO, 2026) == []


def test_no_keyframes():
    tl = timeline("t", EVERY_DAY)
    assert codes(validate_timeline(tl, group(tl), AMSTERDAM, 2026)) == ["no_keyframes"]


def test_unknown_scene():
    tl = timeline("t", EVERY_DAY, clock("a", "07:00", "ghost"))
    issues = validate_timeline(tl, group(tl), AMSTERDAM, 2026)
    assert codes(issues) == ["unknown_scene"]
    assert issues[0].scene_id == "ghost"
    assert issues[0].keyframe_ids == ("a",)


@pytest.mark.parametrize(
    "keyframe",
    [
        Keyframe(id="bad", scene_id="day", kind=KeyframeKind.CLOCK),
        Keyframe(id="bad", scene_id="day", kind=KeyframeKind.SOLAR),
        solar("bad", SunEventKind.ELEVATION, direction=Direction.RISING),
        solar("bad", SunEventKind.ELEVATION, elevation=10),
        solar("bad", SunEventKind.ELEVATION, elevation=-95, direction=Direction.SETTING),
        solar("bad", SunEventKind.ELEVATION, elevation=75, direction=Direction.RISING),  # never reached
        solar("bad", compression=120),
        solar("bad", compression=-1),
        solar("bad", clamp=ClampWindow(earliest=time(9, 0), latest=time(7, 0))),
    ],
)
def test_invalid_keyframe(keyframe):
    tl = timeline("t", EVERY_DAY, clock("a", "05:00"), keyframe, clock("b", "12:00"))
    issues = validate_timeline(tl, group(tl), AMSTERDAM, 2026)
    assert codes(issues) == ["invalid_keyframe"]
    assert issues[0].keyframe_ids == ("bad",)
    assert issues[0].severity == "error"


def test_valid_elevation_keyframe():
    tl = timeline(
        "t",
        EVERY_DAY,
        clock("a", "02:00"),
        solar("golden", SunEventKind.ELEVATION, elevation=6, direction=Direction.SETTING, compression=50),
        clock("b", "23:30"),
    )
    assert validate_timeline(tl, group(tl), AMSTERDAM, 2026) == []


def test_validate_group_covers_weekdays_exactly_once():
    assert validate_group(group(WEEKDAY_TL, WEEKEND_TL), AMSTERDAM, 2026) == []

    gap = validate_group(group(WEEKDAY_TL), AMSTERDAM, 2026)
    assert codes(gap) == ["weekday_gap"]
    assert "Saturday" in gap[0].message and "Sunday" in gap[0].message
    assert gap[0].group_id == "living"

    every_day = timeline("all", EVERY_DAY, clock("x", "08:00"))
    overlap = validate_group(group(WEEKDAY_TL, WEEKEND_TL, every_day), AMSTERDAM, 2026)
    assert codes(overlap) == ["weekday_overlap"] * 7
    assert all(i.severity == "error" for i in overlap)


def test_validate_group_includes_timeline_issues():
    broken = timeline("weekend", WEEKEND, clock("late", "21:00"), clock("early", "07:00", "ghost"))
    issues = validate_group(group(WEEKDAY_TL, broken), AMSTERDAM, 2026)
    assert sorted(codes(issues)) == ["order", "unknown_scene"]
    assert all(i.timeline_id == "weekend" for i in issues)


def test_validate_group_without_timelines():
    assert codes(validate_group(group(), AMSTERDAM, 2026)) == ["weekday_gap"]


def test_validate_config_light_in_two_groups():
    living = group(WEEKDAY_TL, WEEKEND_TL, gid="living", lights=("light.a", "light.b"))
    kitchen = group(WEEKDAY_TL, WEEKEND_TL, gid="kitchen", lights=("light.b", "light.c"))
    hall = group(WEEKDAY_TL, WEEKEND_TL, gid="hall", lights=("light.d",))
    issues = validate_config(
        Config(groups={"living": living, "kitchen": kitchen, "hall": hall}), AMSTERDAM, 2026
    )
    assert codes(issues) == ["light_in_two_groups", "light_in_two_groups"]
    assert {i.group_id for i in issues} == {"living", "kitchen"}
    assert all(i.entity_id == "light.b" and i.severity == "error" for i in issues)


def test_validate_config_includes_group_issues():
    config = Config(groups={"living": group(WEEKDAY_TL)})
    assert codes(validate_config(config, AMSTERDAM, 2026)) == ["weekday_gap"]
    assert validate_config(Config(), AMSTERDAM, 2026) == []
