import time as perf
from datetime import UTC, date, datetime, time, timedelta
from zoneinfo import ZoneInfo

import pytest
from astral import Observer
from astral import sun as astral_sun

from engine.model import ClampWindow, Direction, Location, SunEventKind, SunSpec
from engine.solar import (
    minutes_of,
    solar_keyframe_minutes,
    solar_keyframe_time,
    sun_event_time,
    yearly_profile,
    yearly_span,
)

AMSTERDAM = Location(latitude=52.3676, longitude=4.9041, elevation_m=0, time_zone="Europe/Amsterdam")
TROMSO = Location(latitude=69.6496, longitude=18.9560, elevation_m=0, time_zone="Europe/Oslo")
AUCKLAND = Location(latitude=-36.8485, longitude=174.7633, elevation_m=0, time_zone="Pacific/Auckland")
KIRITIMATI = Location(latitude=1.87, longitude=-157.43, elevation_m=0, time_zone="Pacific/Kiritimati")

SUNRISE = SunSpec(event=SunEventKind.SUNRISE)
SUNSET = SunSpec(event=SunEventKind.SUNSET)


def _clock(moment: datetime) -> float:
    return minutes_of(moment.time())


def _hm(text: str) -> float:
    return minutes_of(time.fromisoformat(text))


# --- Sun Events -----------------------------------------------------------------


@pytest.mark.parametrize(
    ("day", "expected", "utc_offset_h"),
    [
        (date(2026, 6, 21), "05:18", 2),  # summer, CEST
        (date(2026, 12, 21), "08:48", 1),  # winter, CET
    ],
)
def test_amsterdam_sunrise_in_local_clock_time(day, expected, utc_offset_h):
    moment = sun_event_time(SUNRISE, day, AMSTERDAM)
    assert moment.date() == day
    assert moment.utcoffset() == timedelta(hours=utc_offset_h)
    assert _clock(moment) == pytest.approx(_hm(expected), abs=2)


def test_amsterdam_dst_change_day_shifts_clock_time_by_an_hour():
    before = sun_event_time(SUNRISE, date(2026, 10, 24), AMSTERDAM)
    after = sun_event_time(SUNRISE, date(2026, 10, 25), AMSTERDAM)
    assert before.utcoffset() == timedelta(hours=2)
    assert after.utcoffset() == timedelta(hours=1)
    # The sun rises ~2 minutes later in real time, but the clock goes back an hour.
    assert _clock(after) - _clock(before) == pytest.approx(-58, abs=2)
    real = after.astimezone(UTC) - before.astimezone(UTC)
    assert real - timedelta(days=1) == pytest.approx(timedelta(minutes=2), abs=timedelta(minutes=1))


def test_amsterdam_events_are_in_daily_order():
    day = date(2026, 4, 15)
    times = [
        sun_event_time(SunSpec(event=kind), day, AMSTERDAM)
        for kind in (
            SunEventKind.DAWN,
            SunEventKind.SUNRISE,
            SunEventKind.NOON,
            SunEventKind.SUNSET,
            SunEventKind.DUSK,
        )
    ]
    assert times == sorted(times)
    assert all(t.date() == day for t in times)
    assert _clock(times[2]) == pytest.approx(_hm("13:38"), abs=3)  # solar noon, CEST


def test_dawn_and_dusk_are_civil_twilight():
    day = date(2026, 3, 1)
    rising = SunSpec(event=SunEventKind.ELEVATION, elevation=-6, direction=Direction.RISING)
    setting = SunSpec(event=SunEventKind.ELEVATION, elevation=-6, direction=Direction.SETTING)
    dawn = sun_event_time(SunSpec(event=SunEventKind.DAWN), day, AMSTERDAM)
    dusk = sun_event_time(SunSpec(event=SunEventKind.DUSK), day, AMSTERDAM)
    assert abs(sun_event_time(rising, day, AMSTERDAM) - dawn) < timedelta(seconds=1)
    assert abs(sun_event_time(setting, day, AMSTERDAM) - dusk) < timedelta(seconds=1)


def test_elevation_events_rising_and_setting():
    day = date(2026, 6, 1)
    rising = SunSpec(event=SunEventKind.ELEVATION, elevation=10, direction=Direction.RISING)
    setting = SunSpec(event=SunEventKind.ELEVATION, elevation=10, direction=Direction.SETTING)
    sunrise = sun_event_time(SUNRISE, day, AMSTERDAM)
    noon = sun_event_time(SunSpec(event=SunEventKind.NOON), day, AMSTERDAM)
    sunset = sun_event_time(SUNSET, day, AMSTERDAM)
    assert sunrise < sun_event_time(rising, day, AMSTERDAM) < noon
    assert noon < sun_event_time(setting, day, AMSTERDAM) < sunset


def test_elevation_not_reached_in_winter_falls_back_to_nearest_day():
    spec = SunSpec(event=SunEventKind.ELEVATION, elevation=40, direction=Direction.RISING)
    observer = Observer(AMSTERDAM.latitude, AMSTERDAM.longitude, 0.0)
    with pytest.raises(ValueError):
        astral_sun.time_at_elevation(observer, 40, date(2026, 12, 21))
    moment = sun_event_time(spec, date(2026, 12, 21), AMSTERDAM)
    assert moment.date() == date(2026, 12, 21)
    assert _clock(moment) == pytest.approx(
        _clock(_astral_nearest(spec, date(2026, 12, 21), AMSTERDAM)), abs=0.02
    )


def test_elevation_never_reached_raises():
    spec = SunSpec(event=SunEventKind.ELEVATION, elevation=70, direction=Direction.RISING)
    with pytest.raises(ValueError):
        sun_event_time(spec, date(2026, 6, 21), AMSTERDAM)
    with pytest.raises(ValueError):
        yearly_span(spec, AMSTERDAM, 2026)


@pytest.mark.parametrize(
    "spec",
    [
        SunSpec(event=SunEventKind.ELEVATION, direction=Direction.RISING),
        SunSpec(event=SunEventKind.ELEVATION, elevation=10),
        SunSpec(event=SunEventKind.ELEVATION, elevation=95, direction=Direction.RISING),
    ],
)
def test_malformed_elevation_spec_raises(spec):
    with pytest.raises(ValueError):
        sun_event_time(spec, date(2026, 6, 21), AMSTERDAM)


def _astral_nearest(spec: SunSpec, day: date, location: Location) -> datetime:
    """Independent nearest-day lookup straight from astral (Europe, so astral date == local date)."""
    observer = Observer(location.latitude, location.longitude, 0.0)
    funcs = {
        SunEventKind.SUNRISE: lambda d: astral_sun.sunrise(observer, d),
        SunEventKind.SUNSET: lambda d: astral_sun.sunset(observer, d),
        SunEventKind.DUSK: lambda d: astral_sun.dusk(observer, d),
        SunEventKind.ELEVATION: lambda d: astral_sun.time_at_elevation(observer, spec.elevation, d),
    }
    for distance in range(200):
        for other in (day - timedelta(days=distance), day + timedelta(days=distance)):
            try:
                return funcs[spec.event](other).astimezone(ZoneInfo(location.time_zone))
            except ValueError:
                pass
    raise AssertionError("not found")


def test_tromso_polar_night_uses_nearest_day_with_a_sunrise():
    day = date(2026, 12, 21)
    observer = Observer(TROMSO.latitude, TROMSO.longitude, 0.0)
    with pytest.raises(ValueError):
        astral_sun.sunrise(observer, day)
    moment = sun_event_time(SUNRISE, day, TROMSO)
    assert moment.date() == day
    assert moment.utcoffset() == timedelta(hours=1)
    nearest = _astral_nearest(SUNRISE, day, TROMSO)
    assert nearest.date() != day
    assert _clock(moment) == pytest.approx(_clock(nearest), abs=0.02)
    # Around the middle of the polar night the fallback time stays put.
    assert sun_event_time(SUNRISE, date(2026, 12, 15), TROMSO).time() == moment.time()


def test_tromso_midnight_sun_uses_nearest_day_with_a_sunset():
    day = date(2026, 6, 21)
    observer = Observer(TROMSO.latitude, TROMSO.longitude, 0.0)
    with pytest.raises(ValueError):
        astral_sun.sunset(observer, day)
    moment = sun_event_time(SUNSET, day, TROMSO)
    assert moment.date() in (day, day + timedelta(days=1))  # last sunsets fall just after midnight


def test_tromso_profile_covers_every_day_and_runs_past_midnight():
    profile = yearly_profile(SUNSET, TROMSO, 2026)
    assert len(profile) == 365
    # Just before the midnight sun the sun sets after 24:00 of the day it belongs to.
    assert max(profile) > 1440
    assert yearly_span(SUNSET, TROMSO, 2026)[1] == pytest.approx(max(profile))


@pytest.mark.parametrize("location", [AUCKLAND, KIRITIMATI, AMSTERDAM])
def test_events_belong_to_the_requested_local_day_far_from_utc(location):
    day = date(2026, 1, 1)
    for _ in range(0, 365, 11):
        for kind in (SunEventKind.SUNRISE, SunEventKind.NOON, SunEventKind.SUNSET):
            assert sun_event_time(SunSpec(event=kind), day, location).date() == day
        day += timedelta(days=11)


def test_auckland_summer_sunrise_in_nzdt():
    moment = sun_event_time(SUNRISE, date(2026, 12, 21), AUCKLAND)
    assert moment.utcoffset() == timedelta(hours=13)
    assert _clock(moment) == pytest.approx(_hm("05:58"), abs=3)


# --- yearly_profile ---------------------------------------------------------------


def test_yearly_profile_has_one_entry_per_day_and_includes_offset():
    profile = yearly_profile(SUNRISE, AMSTERDAM, 2026)
    assert len(profile) == 365
    assert len(yearly_profile(SUNRISE, AMSTERDAM, 2028)) == 366
    shifted = yearly_profile(SunSpec(event=SunEventKind.SUNRISE, offset_minutes=-30), AMSTERDAM, 2026)
    assert shifted == pytest.approx([m - 30 for m in profile])
    jun21 = date(2026, 6, 21).timetuple().tm_yday - 1
    assert profile[jun21] == pytest.approx(_clock(sun_event_time(SUNRISE, date(2026, 6, 21), AMSTERDAM)))


def test_yearly_profile_is_memoised():
    spec = SunSpec(event=SunEventKind.DUSK, offset_minutes=12.5)
    yearly_profile(spec, AMSTERDAM, 2030)
    start = perf.perf_counter()
    for _ in range(200):
        yearly_profile(spec, AMSTERDAM, 2030)
        solar_keyframe_time(spec, date(2030, 5, 5), AMSTERDAM)
        yearly_span(spec, AMSTERDAM, 2030)
    assert perf.perf_counter() - start < 0.5


# --- Compression, Clamp Window, Yearly Span ---------------------------------------


def _raw_bounds(spec: SunSpec, year: int = 2026) -> tuple[float, float]:
    profile = yearly_profile(spec, AMSTERDAM, year)
    return min(profile), max(profile)


def test_full_compression_follows_the_sun_plus_offset():
    spec = SunSpec(event=SunEventKind.SUNRISE, offset_minutes=15, compression=100)
    for day in (date(2026, 1, 10), date(2026, 6, 21), date(2026, 10, 25)):
        expected = sun_event_time(SUNRISE, day, AMSTERDAM) + timedelta(minutes=15)
        assert abs(solar_keyframe_time(spec, day, AMSTERDAM) - expected) <= timedelta(seconds=1)
    assert yearly_span(spec, AMSTERDAM, 2026) == pytest.approx(_raw_bounds(spec))


def test_zero_compression_is_a_fixed_clock_time_all_year():
    spec = SunSpec(event=SunEventKind.SUNRISE, compression=0)
    low, high = _raw_bounds(spec)
    midpoint = (low + high) / 2
    days = [date(2026, 1, 1) + timedelta(days=i) for i in range(0, 365, 7)] + [date(2026, 10, 25)]
    for day in days:
        moment = solar_keyframe_time(spec, day, AMSTERDAM)
        assert moment.date() == day
        assert _clock(moment) == pytest.approx(midpoint, abs=1 / 60)
    assert yearly_span(spec, AMSTERDAM, 2026) == pytest.approx((midpoint, midpoint))


def test_half_compression_halves_the_yearly_variation():
    spec = SunSpec(event=SunEventKind.SUNRISE, compression=50, offset_minutes=-20)
    low, high = _raw_bounds(spec)
    midpoint = (low + high) / 2
    earliest, latest = yearly_span(spec, AMSTERDAM, 2026)
    assert latest - earliest == pytest.approx((high - low) / 2)
    assert (earliest + latest) / 2 == pytest.approx(midpoint)
    for day in (date(2026, 6, 21), date(2026, 12, 21), date(2026, 10, 25)):
        raw = _clock(sun_event_time(SUNRISE, day, AMSTERDAM)) - 20
        assert solar_keyframe_minutes(spec, day, AMSTERDAM) == pytest.approx(
            midpoint + 0.5 * (raw - midpoint)
        )


def test_compression_on_dst_change_day_uses_local_clock_minutes():
    spec = SunSpec(event=SunEventKind.SUNRISE, compression=50)
    before = solar_keyframe_minutes(spec, date(2026, 10, 24), AMSTERDAM)
    after = solar_keyframe_minutes(spec, date(2026, 10, 25), AMSTERDAM)
    assert after - before == pytest.approx(-29, abs=1)  # half of the ~58 min clock jump
    assert solar_keyframe_time(spec, date(2026, 10, 25), AMSTERDAM).utcoffset() == timedelta(hours=1)


def test_clamp_window_is_applied_after_compression():
    clamp = ClampWindow(earliest=time(6, 30), latest=time(7, 45))
    spec = SunSpec(event=SunEventKind.SUNRISE, compression=50, clamp=clamp)
    summer = solar_keyframe_time(spec, date(2026, 6, 21), AMSTERDAM)
    winter = solar_keyframe_time(spec, date(2026, 12, 21), AMSTERDAM)
    assert summer.time() == time(6, 30)  # compressed ~06:11, clamped up
    assert winter.time() == time(7, 45)  # compressed ~07:56, clamped down
    spring = date(2026, 4, 15)
    unclamped = SunSpec(event=SunEventKind.SUNRISE, compression=50)
    assert solar_keyframe_minutes(spec, spring, AMSTERDAM) == pytest.approx(
        solar_keyframe_minutes(unclamped, spring, AMSTERDAM)
    )
    assert yearly_span(spec, AMSTERDAM, 2026) == pytest.approx((390, 465))


def test_clamp_window_with_only_one_bound():
    spec = SunSpec(event=SunEventKind.SUNSET, clamp=ClampWindow(latest=time(21, 0)))
    earliest, latest = yearly_span(spec, AMSTERDAM, 2026)
    assert latest == 21 * 60
    assert earliest == pytest.approx(_raw_bounds(SUNSET)[0])
