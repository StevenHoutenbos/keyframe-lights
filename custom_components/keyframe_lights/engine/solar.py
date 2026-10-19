"""Sun Events and Solar Keyframe timing (Compression, Clamp Window, Yearly Span).

All results are in local clock time of Location.time_zone, DST included.
Uses `astral` (already a Home Assistant core dependency).
"""

from __future__ import annotations

from datetime import date, datetime

from .model import Location, SunSpec


def sun_event_time(spec: SunSpec, day: date, location: Location) -> datetime:
    """Raw time of spec's Sun Event on `day` (no offset/compression/clamp), tz-aware local.

    On days the event does not occur (polar day/night, no civil dusk at midsummer…),
    use the event's time-of-day from the nearest day on which it does occur.
    """
    raise NotImplementedError


def yearly_profile(spec: SunSpec, location: Location, year: int) -> list[float]:
    """Minutes after local midnight of the raw Sun Event + offset, one entry per day of `year`.

    Cache-friendly: callers may memoise on (spec, location, year).
    """
    raise NotImplementedError


def solar_keyframe_time(spec: SunSpec, day: date, location: Location) -> datetime:
    """Actual time of a Solar Keyframe on `day`: event + offset, Compression around the
    yearly midpoint (midpoint = (min + max) / 2 of yearly_profile), then Clamp Window."""
    raise NotImplementedError


def yearly_span(spec: SunSpec, location: Location, year: int) -> tuple[float, float]:
    """(earliest, latest) minutes after local midnight the keyframe falls across `year`,
    after Compression and Clamp Window."""
    raise NotImplementedError
