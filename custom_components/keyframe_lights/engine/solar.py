"""Sun Events and Solar Keyframe timing (Compression, Clamp Window, Yearly Span).

All results are in local clock time of Location.time_zone, DST included.
Uses `astral` (already a Home Assistant core dependency).

Times are handled as *local clock minutes after midnight* of the day they belong
to. A Sun Event belongs to the local day whose solar noon it surrounds, so an
event can fall slightly before 00:00 (< 0) or after 24:00 (>= 1440) of its day,
e.g. civil dusk just after midnight at high latitudes in early summer.
"""

from __future__ import annotations

from datetime import date, datetime, time, timedelta
from functools import lru_cache
from zoneinfo import ZoneInfo

from astral import Observer, SunDirection
from astral import sun as astral_sun

from .model import ClampWindow, Direction, Location, SunEventKind, SunSpec

# How far the nearest-day fallback searches, in days either side.
_FALLBACK_SEARCH_DAYS = 366

# (event, elevation, direction): the part of a SunSpec that decides the raw Sun Event.
_EventKey = tuple[SunEventKind, float | None, Direction | None]


def minutes_of(value: time) -> float:
    """Clock time as minutes after midnight."""
    return value.hour * 60 + value.minute + value.second / 60 + value.microsecond / 60_000_000


def local_datetime(day: date, minutes: float, tz: ZoneInfo) -> datetime:
    """`day`'s local midnight plus `minutes` of wall-clock time (may run into another date)."""
    naive = datetime.combine(day, time()) + timedelta(seconds=round(minutes * 60))
    return naive.replace(tzinfo=tz)


def _event_key(spec: SunSpec) -> _EventKey:
    if spec.event is SunEventKind.ELEVATION:
        if spec.elevation is None or spec.direction is None:
            raise ValueError("An elevation Sun Event needs an elevation and a direction")
        if not -90.0 <= spec.elevation <= 90.0:
            raise ValueError(f"Elevation {spec.elevation}° is outside -90..90°")
        return (spec.event, float(spec.elevation), spec.direction)
    return (spec.event, None, None)


def _observer(location: Location) -> Observer:
    return Observer(float(location.latitude), float(location.longitude), float(location.elevation_m))


def _astral_utc(key: _EventKey, observer: Observer, astral_day: date) -> datetime:
    """The event as astral computes it for `astral_day` (UTC). Raises ValueError if it doesn't occur."""
    event, elevation, direction = key
    if event is SunEventKind.DAWN:
        return astral_sun.dawn(observer, astral_day)
    if event is SunEventKind.SUNRISE:
        return astral_sun.sunrise(observer, astral_day)
    if event is SunEventKind.NOON:
        return astral_sun.noon(observer, astral_day)
    if event is SunEventKind.SUNSET:
        return astral_sun.sunset(observer, astral_day)
    if event is SunEventKind.DUSK:
        return astral_sun.dusk(observer, astral_day)
    sun_direction = SunDirection.RISING if direction is Direction.RISING else SunDirection.SETTING
    assert elevation is not None
    return astral_sun.time_at_elevation(observer, elevation, astral_day, sun_direction)


@lru_cache(maxsize=4096)
def _astral_day(day: date, location: Location) -> date:
    """The date astral must be asked for to get the events around `day`'s local solar noon.

    astral computes around solar noon of the *UTC* date; far from UTC (e.g. UTC+13)
    that noon falls on a neighbouring local date.
    """
    tz = ZoneInfo(location.time_zone)
    observer = _observer(location)
    for candidate in (day, day - timedelta(days=1), day + timedelta(days=1)):
        if astral_sun.noon(observer, candidate).astimezone(tz).date() == day:
            return candidate
    return day


@lru_cache(maxsize=16384)
def _occurrence(key: _EventKey, location: Location, day: date) -> datetime | None:
    """The event belonging to local `day` (tz-aware local), or None if it doesn't occur."""
    try:
        moment = _astral_utc(key, _observer(location), _astral_day(day, location))
    except ValueError:
        return None
    return moment.astimezone(ZoneInfo(location.time_zone))


def _minutes_after_midnight(moment: datetime, day: date) -> float:
    return (moment.date() - day).days * 1440 + minutes_of(moment.time())


@lru_cache(maxsize=16384)
def _raw_minutes(key: _EventKey, location: Location, day: date) -> float:
    """Local clock minutes of the event on `day`, with the nearest-day fallback.

    On a tie between an earlier and a later day, the earlier day wins.
    """
    moment = _occurrence(key, location, day)
    if moment is not None:
        return _minutes_after_midnight(moment, day)
    for distance in range(1, _FALLBACK_SEARCH_DAYS + 1):
        for other in (day - timedelta(days=distance), day + timedelta(days=distance)):
            moment = _occurrence(key, location, other)
            if moment is not None:
                return _minutes_after_midnight(moment, other)
    raise ValueError(f"Sun Event {key[0].value} never occurs at this location")


@lru_cache(maxsize=256)
def _event_profile(key: _EventKey, location: Location, year: int) -> tuple[float, ...]:
    first = date(year, 1, 1)
    days = (date(year + 1, 1, 1) - first).days
    return tuple(_raw_minutes(key, location, first + timedelta(days=i)) for i in range(days))


@lru_cache(maxsize=256)
def _event_bounds(key: _EventKey, location: Location, year: int) -> tuple[float, float]:
    profile = _event_profile(key, location, year)
    return min(profile), max(profile)


def sun_event_time(spec: SunSpec, day: date, location: Location) -> datetime:
    """Raw time of spec's Sun Event on `day` (no offset/compression/clamp), tz-aware local.

    On days the event does not occur (polar day/night, no civil dusk at midsummer…),
    use the event's time-of-day from the nearest day on which it does occur.
    Raises ValueError if the spec is malformed or the event never occurs at `location`.
    """
    key = _event_key(spec)
    moment = _occurrence(key, location, day)
    if moment is not None:
        return moment
    return local_datetime(day, _raw_minutes(key, location, day), ZoneInfo(location.time_zone))


def yearly_profile(spec: SunSpec, location: Location, year: int) -> list[float]:
    """Minutes after local midnight of the raw Sun Event + offset, one entry per day of `year`.

    Cache-friendly: callers may memoise on (spec, location, year). (The underlying
    astral results are memoised here already.)
    """
    offset = spec.offset_minutes
    return [minutes + offset for minutes in _event_profile(_event_key(spec), location, year)]


def _compress_and_clamp(spec: SunSpec, raw: float, bounds: tuple[float, float]) -> float:
    """Compression around the yearly midpoint, then Clamp Window. Monotone non-decreasing in raw."""
    midpoint = (bounds[0] + bounds[1]) / 2 + spec.offset_minutes
    minutes = midpoint + spec.compression / 100 * (raw + spec.offset_minutes - midpoint)
    return _clamp(minutes, spec.clamp)


def _clamp(minutes: float, clamp: ClampWindow | None) -> float:
    if clamp is None:
        return minutes
    if clamp.earliest is not None:
        minutes = max(minutes, minutes_of(clamp.earliest))
    if clamp.latest is not None:
        minutes = min(minutes, minutes_of(clamp.latest))
    return minutes


def solar_keyframe_minutes(spec: SunSpec, day: date, location: Location) -> float:
    """solar_keyframe_time as local clock minutes after `day`'s midnight."""
    key = _event_key(spec)
    raw = _raw_minutes(key, location, day)
    return _compress_and_clamp(spec, raw, _event_bounds(key, location, day.year))


def solar_keyframe_time(spec: SunSpec, day: date, location: Location) -> datetime:
    """Actual time of a Solar Keyframe on `day`: event + offset, Compression around the
    yearly midpoint (midpoint = (min + max) / 2 of yearly_profile), then Clamp Window."""
    return local_datetime(day, solar_keyframe_minutes(spec, day, location), ZoneInfo(location.time_zone))


def yearly_span(spec: SunSpec, location: Location, year: int) -> tuple[float, float]:
    """(earliest, latest) minutes after local midnight the keyframe falls across `year`,
    after Compression and Clamp Window."""
    bounds = _event_bounds(_event_key(spec), location, year)
    return (
        _compress_and_clamp(spec, bounds[0], bounds),
        _compress_and_clamp(spec, bounds[1], bounds),
    )
