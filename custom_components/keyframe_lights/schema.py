"""Shape of a Light Group on the wire (engine/model.py to_dict), checked before parsing.

LightGroup.from_dict accepts anything it can index into, so a malformed payload (a
string interval, a 2-element rgb, an unknown easing preset) used to be stored and
then fail on every update — or on the next start. This schema only checks types,
enums and formats; what is *meaningful* (overlaps, elevation and Compression ranges,
unknown Scenes) stays with the engine's validation, which explains it to the user.
Unknown keys are allowed so newer panels can send fields this version ignores.
"""

from __future__ import annotations

from datetime import time
from typing import Any

import voluptuous as vol
from homeassistant.helpers import config_validation as cv
from voluptuous.humanize import humanize_error

from .engine.hold import check_release_minutes
from .engine.model import (
    EASING_PRESETS,
    BoostColor,
    Direction,
    HoldPolicy,
    KeyframeKind,
    SunEventKind,
    TransitionKind,
)


def _number(value: Any) -> float:
    if isinstance(value, bool) or not isinstance(value, int | float):
        raise vol.Invalid("expected a number")
    return value


def _integer(value: Any) -> int:
    if isinstance(value, bool) or not isinstance(value, int):
        raise vol.Invalid("expected an integer")
    return value


def _release_minutes(value: Any) -> int:
    """0 (never) or 1 to 1440 minutes: the engine's bounds (#62)."""
    try:
        return check_release_minutes(_integer(value))
    except ValueError as err:
        raise vol.Invalid(str(err)) from err


def _clock(value: Any) -> str:
    if not isinstance(value, str):
        raise vol.Invalid("expected a time 'HH:MM'")
    try:
        time.fromisoformat(value)
    except ValueError as err:
        raise vol.Invalid(f"invalid time '{value}'") from err
    return value


def _values(enum: type) -> vol.In:
    return vol.In([member.value for member in enum])


def _keyed_by_id(item_schema: vol.Schema) -> vol.All:
    """{id: item} where every item's own id matches its key."""

    def check(value: dict[str, Any]) -> dict[str, Any]:
        for key, item in value.items():
            if item.get("id") != key:
                raise vol.Invalid(f"key '{key}' does not match id '{item.get('id')}'")
        return value

    return vol.All({str: item_schema}, check)


_OPTIONAL_NUMBER = vol.Any(None, _number)

LIGHT_SETTING = vol.Schema(
    {
        vol.Optional("on"): vol.Any(None, bool),
        vol.Optional("brightness"): vol.Any(None, vol.All(_number, vol.Range(min=0, max=100))),
        vol.Optional("color_temp_kelvin"): vol.Any(None, vol.All(_number, vol.Range(min=1000, max=40000))),
        vol.Optional("rgb_color"): vol.Any(
            None, vol.All([vol.All(_integer, vol.Range(min=0, max=255))], vol.Length(min=3, max=3))
        ),
    },
    extra=vol.ALLOW_EXTRA,
)

SCENE = vol.Schema(
    {
        vol.Required("id"): str,
        vol.Required("name"): str,
        vol.Optional("default"): vol.Any(None, LIGHT_SETTING),
        vol.Optional("lights"): {cv.entity_id: LIGHT_SETTING},
    },
    extra=vol.ALLOW_EXTRA,
)

EASING = vol.Schema(
    {
        vol.Optional("preset"): vol.In(list(EASING_PRESETS)),
        vol.Optional("bezier"): vol.Any(None, vol.All([_number], vol.Length(min=4, max=4))),
    },
    extra=vol.ALLOW_EXTRA,
)

TRANSITION = vol.Schema(
    {
        vol.Optional("kind"): _values(TransitionKind),
        vol.Optional("fade_minutes"): vol.All(_number, vol.Range(min=0, max=24 * 60)),
        vol.Optional("easing"): EASING,
    },
    extra=vol.ALLOW_EXTRA,
)

CLAMP = vol.Schema(
    {vol.Optional("earliest"): vol.Any(None, _clock), vol.Optional("latest"): vol.Any(None, _clock)},
    extra=vol.ALLOW_EXTRA,
)

SUN = vol.Schema(
    {
        vol.Required("event"): _values(SunEventKind),
        vol.Optional("elevation"): _OPTIONAL_NUMBER,
        vol.Optional("direction"): vol.Any(None, _values(Direction)),
        vol.Optional("offset_minutes"): vol.All(_number, vol.Range(min=-24 * 60, max=24 * 60)),
        vol.Optional("compression"): _number,
        vol.Optional("clamp"): vol.Any(None, CLAMP),
    },
    extra=vol.ALLOW_EXTRA,
)

KEYFRAME = vol.Schema(
    {
        vol.Required("id"): str,
        vol.Required("scene_id"): str,
        vol.Required("kind"): _values(KeyframeKind),
        vol.Optional("clock_time"): vol.Any(None, _clock),
        vol.Optional("sun"): vol.Any(None, SUN),
        vol.Optional("transition"): TRANSITION,
        vol.Optional("auto_on"): bool,
        vol.Optional("reset_dimmer"): bool,
    },
    extra=vol.ALLOW_EXTRA,
)

TIMELINE = vol.Schema(
    {
        vol.Required("id"): str,
        vol.Required("name"): str,
        vol.Optional("weekdays"): [vol.All(_integer, vol.Range(min=0, max=6))],
        vol.Optional("keyframes"): [KEYFRAME],
    },
    extra=vol.ALLOW_EXTRA,
)

LIGHT_GROUP = vol.Schema(
    {
        vol.Required("id"): vol.All(str, vol.Length(min=1)),
        vol.Required("name"): str,
        vol.Optional("lights"): [cv.entity_domain("light")],
        vol.Optional("hold_policy"): _values(HoldPolicy),
        # 0 = a Manual Hold never releases on its own; else 1 to 1440 minutes (#62).
        vol.Optional("hold_release_minutes"): _release_minutes,
        vol.Optional("boost_color"): _values(BoostColor),
        vol.Optional("update_interval_s"): vol.All(_integer, vol.Range(min=1, max=3600)),
        vol.Optional("scenes"): _keyed_by_id(SCENE),
        vol.Optional("timelines"): _keyed_by_id(TIMELINE),
        vol.Optional("dimmer_responses"): {
            cv.entity_id: [vol.All([vol.All(_number, vol.Range(min=0, max=1))], vol.Length(min=2, max=2))]
        },
        vol.Optional("light_options"): {
            cv.entity_id: vol.Schema({vol.Optional("small_steps"): bool}, extra=vol.ALLOW_EXTRA)
        },
    },
    extra=vol.ALLOW_EXTRA,
)


def _problem(schema: vol.Schema, data: Any) -> str | None:
    try:
        schema(data)
    except vol.Invalid as err:
        return humanize_error(data, err)
    return None


def group_problem(data: Any) -> str | None:
    """Why `data` is not a well-formed Light Group, or None."""
    return _problem(LIGHT_GROUP, data)


def scene_problem(data: Any) -> str | None:
    """Why `data` is not a well-formed Scene, or None."""
    return _problem(SCENE, data)
