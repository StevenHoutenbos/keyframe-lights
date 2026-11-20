"""Domain model for Keyframe Lights.

Pure Python: nothing in ``engine`` may import Home Assistant. Terms follow
CONTEXT.md. Every config type round-trips through ``to_dict``/``from_dict``;
that dict shape is both the storage format and the WebSocket wire format.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from datetime import datetime, time
from enum import StrEnum
from typing import Any

SCHEMA_VERSION = 1

# Named Easing Curves as CSS-style cubic bézier control points (x1, y1, x2, y2).
EASING_PRESETS: dict[str, tuple[float, float, float, float]] = {
    "linear": (0.0, 0.0, 1.0, 1.0),
    "ease_in": (0.42, 0.0, 1.0, 1.0),
    "ease_out": (0.0, 0.0, 0.58, 1.0),
    "ease_in_out": (0.42, 0.0, 0.58, 1.0),
}


class HoldPolicy(StrEnum):
    ENFORCE = "enforce"
    HOLD_LIGHT = "hold_light"
    HOLD_GROUP = "hold_group"


class BoostColor(StrEnum):
    TIMELINE = "timeline"
    NEUTRAL_WHITE = "neutral_white"


class TransitionKind(StrEnum):
    BLEND = "blend"
    FADE = "fade"


class KeyframeKind(StrEnum):
    CLOCK = "clock"
    SOLAR = "solar"


class SunEventKind(StrEnum):
    DAWN = "dawn"  # civil dawn, sun at -6° rising
    SUNRISE = "sunrise"
    NOON = "noon"  # solar noon
    SUNSET = "sunset"
    DUSK = "dusk"  # civil dusk, sun at -6° setting
    ELEVATION = "elevation"  # sun crossing SunSpec.elevation in SunSpec.direction


class Direction(StrEnum):
    RISING = "rising"
    SETTING = "setting"


def _time_to_str(value: time | None) -> str | None:
    return None if value is None else value.strftime("%H:%M")


def _time_from_str(value: str | None) -> time | None:
    return None if value is None else time.fromisoformat(value)


# --- Scenes -----------------------------------------------------------------


@dataclass(frozen=True)
class LightSetting:
    """Values a Scene gives one light. ``None`` means "inherit from the Scene Default".

    brightness is an HA brightness percentage (0-100). At most one of
    color_temp_kelvin / rgb_color is set. A *resolved* Light Setting (see
    engine.scene.resolve_light_setting) always has ``on`` set, and brightness set
    when on.
    """

    on: bool | None = None
    brightness: float | None = None
    color_temp_kelvin: int | None = None
    rgb_color: tuple[int, int, int] | None = None

    def to_dict(self) -> dict[str, Any]:
        return {
            "on": self.on,
            "brightness": self.brightness,
            "color_temp_kelvin": self.color_temp_kelvin,
            "rgb_color": list(self.rgb_color) if self.rgb_color is not None else None,
        }

    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> LightSetting:
        rgb = data.get("rgb_color")
        return cls(
            on=data.get("on"),
            brightness=data.get("brightness"),
            color_temp_kelvin=data.get("color_temp_kelvin"),
            rgb_color=tuple(rgb) if rgb is not None else None,  # type: ignore[arg-type]
        )


@dataclass(frozen=True)
class Scene:
    id: str
    name: str
    default: LightSetting | None = None  # the Scene Default
    lights: dict[str, LightSetting] = field(default_factory=dict)  # entity_id -> Light Setting

    def to_dict(self) -> dict[str, Any]:
        return {
            "id": self.id,
            "name": self.name,
            "default": self.default.to_dict() if self.default else None,
            "lights": {k: v.to_dict() for k, v in self.lights.items()},
        }

    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> Scene:
        default = data.get("default")
        return cls(
            id=data["id"],
            name=data["name"],
            default=LightSetting.from_dict(default) if default else None,
            lights={k: LightSetting.from_dict(v) for k, v in data.get("lights", {}).items()},
        )


# --- Keyframes --------------------------------------------------------------


@dataclass(frozen=True)
class EasingCurve:
    """A preset name, or custom bézier control points (which win when set)."""

    preset: str = "linear"
    bezier: tuple[float, float, float, float] | None = None

    @property
    def control_points(self) -> tuple[float, float, float, float]:
        return self.bezier if self.bezier is not None else EASING_PRESETS[self.preset]

    def to_dict(self) -> dict[str, Any]:
        return {"preset": self.preset, "bezier": list(self.bezier) if self.bezier else None}

    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> EasingCurve:
        bezier = data.get("bezier")
        return cls(
            preset=data.get("preset", "linear"),
            bezier=tuple(bezier) if bezier else None,  # type: ignore[arg-type]
        )


@dataclass(frozen=True)
class Transition:
    """How lights move into the arriving keyframe's scene. Owned by that keyframe.

    One Easing Curve for all attributes for now; per-attribute curves can be
    added later as an optional extra field without migrating stored data.
    """

    kind: TransitionKind = TransitionKind.BLEND
    fade_minutes: float = 10.0  # only used for FADE
    easing: EasingCurve = field(default_factory=EasingCurve)

    def to_dict(self) -> dict[str, Any]:
        return {"kind": self.kind.value, "fade_minutes": self.fade_minutes, "easing": self.easing.to_dict()}

    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> Transition:
        return cls(
            kind=TransitionKind(data.get("kind", "blend")),
            fade_minutes=data.get("fade_minutes", 10.0),
            easing=EasingCurve.from_dict(data.get("easing", {})),
        )


@dataclass(frozen=True)
class ClampWindow:
    earliest: time | None = None
    latest: time | None = None

    def to_dict(self) -> dict[str, Any]:
        return {"earliest": _time_to_str(self.earliest), "latest": _time_to_str(self.latest)}

    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> ClampWindow:
        return cls(earliest=_time_from_str(data.get("earliest")), latest=_time_from_str(data.get("latest")))


@dataclass(frozen=True)
class SunSpec:
    """Anchor of a Solar Keyframe.

    Order of operations: Sun Event time (local clock) + offset -> Compression
    around the yearly midpoint -> Clamp Window.
    """

    event: SunEventKind
    elevation: float | None = None  # degrees, ELEVATION only
    direction: Direction | None = None  # ELEVATION only
    offset_minutes: float = 0.0
    compression: float = 100.0  # 0-100 %; 100 follows the sun, 0 is fixed clock time
    clamp: ClampWindow | None = None

    def to_dict(self) -> dict[str, Any]:
        return {
            "event": self.event.value,
            "elevation": self.elevation,
            "direction": self.direction.value if self.direction else None,
            "offset_minutes": self.offset_minutes,
            "compression": self.compression,
            "clamp": self.clamp.to_dict() if self.clamp else None,
        }

    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> SunSpec:
        direction = data.get("direction")
        clamp = data.get("clamp")
        return cls(
            event=SunEventKind(data["event"]),
            elevation=data.get("elevation"),
            direction=Direction(direction) if direction else None,
            offset_minutes=data.get("offset_minutes", 0.0),
            compression=data.get("compression", 100.0),
            clamp=ClampWindow.from_dict(clamp) if clamp else None,
        )


@dataclass(frozen=True)
class Keyframe:
    id: str
    scene_id: str
    kind: KeyframeKind
    clock_time: time | None = None  # CLOCK only
    sun: SunSpec | None = None  # SOLAR only
    transition: Transition = field(default_factory=Transition)
    auto_on: bool = False
    reset_dimmer: bool = False

    def to_dict(self) -> dict[str, Any]:
        return {
            "id": self.id,
            "scene_id": self.scene_id,
            "kind": self.kind.value,
            "clock_time": _time_to_str(self.clock_time),
            "sun": self.sun.to_dict() if self.sun else None,
            "transition": self.transition.to_dict(),
            "auto_on": self.auto_on,
            "reset_dimmer": self.reset_dimmer,
        }

    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> Keyframe:
        sun = data.get("sun")
        return cls(
            id=data["id"],
            scene_id=data["scene_id"],
            kind=KeyframeKind(data["kind"]),
            clock_time=_time_from_str(data.get("clock_time")),
            sun=SunSpec.from_dict(sun) if sun else None,
            transition=Transition.from_dict(data.get("transition", {})),
            auto_on=data.get("auto_on", False),
            reset_dimmer=data.get("reset_dimmer", False),
        )


@dataclass(frozen=True)
class Timeline:
    """Keyframes in their fixed daily order. weekdays: 0 = Monday ... 6 = Sunday."""

    id: str
    name: str
    weekdays: frozenset[int]
    keyframes: tuple[Keyframe, ...] = ()

    def to_dict(self) -> dict[str, Any]:
        return {
            "id": self.id,
            "name": self.name,
            "weekdays": sorted(self.weekdays),
            "keyframes": [k.to_dict() for k in self.keyframes],
        }

    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> Timeline:
        return cls(
            id=data["id"],
            name=data["name"],
            weekdays=frozenset(data.get("weekdays", [])),
            keyframes=tuple(Keyframe.from_dict(k) for k in data.get("keyframes", [])),
        )


# --- Groups -----------------------------------------------------------------


@dataclass(frozen=True)
class LightOptions:
    small_steps: bool = False  # for bulbs that ignore HA's `transition`

    def to_dict(self) -> dict[str, Any]:
        return {"small_steps": self.small_steps}

    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> LightOptions:
        return cls(small_steps=data.get("small_steps", False))


@dataclass(frozen=True)
class LightGroup:
    id: str
    name: str
    lights: tuple[str, ...] = ()
    hold_policy: HoldPolicy = HoldPolicy.HOLD_GROUP
    # Minutes after which a Manual Hold releases by itself: 0 = never, else 1 to 1440 (#62).
    hold_release_minutes: int = 0
    boost_color: BoostColor = BoostColor.TIMELINE
    update_interval_s: int = 30
    scenes: dict[str, Scene] = field(default_factory=dict)
    timelines: dict[str, Timeline] = field(default_factory=dict)
    # Dimmer Response per light: points (x, y), x = how far below neutral (0..1),
    # y = share of scene brightness (0..1). Missing light = linear.
    dimmer_responses: dict[str, tuple[tuple[float, float], ...]] = field(default_factory=dict)
    light_options: dict[str, LightOptions] = field(default_factory=dict)

    def to_dict(self) -> dict[str, Any]:
        return {
            "id": self.id,
            "name": self.name,
            "lights": list(self.lights),
            "hold_policy": self.hold_policy.value,
            "hold_release_minutes": self.hold_release_minutes,
            "boost_color": self.boost_color.value,
            "update_interval_s": self.update_interval_s,
            "scenes": {k: v.to_dict() for k, v in self.scenes.items()},
            "timelines": {k: v.to_dict() for k, v in self.timelines.items()},
            "dimmer_responses": {k: [list(p) for p in v] for k, v in self.dimmer_responses.items()},
            "light_options": {k: v.to_dict() for k, v in self.light_options.items()},
        }

    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> LightGroup:
        return cls(
            id=data["id"],
            name=data["name"],
            lights=tuple(data.get("lights", [])),
            hold_policy=HoldPolicy(data.get("hold_policy", "hold_group")),
            hold_release_minutes=int(data.get("hold_release_minutes", 0)),
            boost_color=BoostColor(data.get("boost_color", "timeline")),
            update_interval_s=data.get("update_interval_s", 30),
            scenes={k: Scene.from_dict(v) for k, v in data.get("scenes", {}).items()},
            timelines={k: Timeline.from_dict(v) for k, v in data.get("timelines", {}).items()},
            dimmer_responses={
                k: tuple((float(x), float(y)) for x, y in v)
                for k, v in data.get("dimmer_responses", {}).items()
            },
            light_options={k: LightOptions.from_dict(v) for k, v in data.get("light_options", {}).items()},
        )


@dataclass(frozen=True)
class Config:
    groups: dict[str, LightGroup] = field(default_factory=dict)
    version: int = SCHEMA_VERSION

    def to_dict(self) -> dict[str, Any]:
        return {"version": self.version, "groups": {k: v.to_dict() for k, v in self.groups.items()}}

    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> Config:
        return cls(
            groups={k: LightGroup.from_dict(v) for k, v in data.get("groups", {}).items()},
            version=data.get("version", SCHEMA_VERSION),
        )


# --- Engine inputs and outputs (not stored) ---------------------------------


@dataclass(frozen=True)
class Location:
    latitude: float
    longitude: float
    elevation_m: float
    time_zone: str  # IANA name, e.g. "Europe/Amsterdam"


@dataclass(frozen=True)
class Capabilities:
    """What a light supports, derived from HA's supported_color_modes."""

    brightness: bool = True
    color_temp: bool = False
    color: bool = False
    min_kelvin: int | None = None
    max_kelvin: int | None = None

    def to_dict(self) -> dict[str, Any]:
        return {
            "brightness": self.brightness,
            "color_temp": self.color_temp,
            "color": self.color,
            "min_kelvin": self.min_kelvin,
            "max_kelvin": self.max_kelvin,
        }


@dataclass(frozen=True)
class ResolvedKeyframe:
    """A keyframe placed on a concrete local datetime (tz-aware)."""

    keyframe: Keyframe
    timeline_id: str
    at: datetime
    pinned: bool = False  # True when Pinning moved it


@dataclass(frozen=True)
class Segment:
    """The gap the current moment falls in: previous.at <= now < next.at.

    previous/next may come from different days' Active Timelines (midnight crossing).
    """

    previous: ResolvedKeyframe
    next: ResolvedKeyframe


@dataclass(frozen=True)
class ValidationIssue:
    """code is one of: overlap, order, unknown_scene, no_keyframes, weekday_gap,
    weekday_overlap, light_in_two_groups, invalid_keyframe, unsupported_setting.
    severity "error" blocks saving; "warning" does not."""

    code: str
    message: str
    severity: str = "error"
    group_id: str | None = None
    timeline_id: str | None = None
    keyframe_ids: tuple[str, ...] = ()
    scene_id: str | None = None
    entity_id: str | None = None

    def to_dict(self) -> dict[str, Any]:
        return {
            "code": self.code,
            "message": self.message,
            "severity": self.severity,
            "group_id": self.group_id,
            "timeline_id": self.timeline_id,
            "keyframe_ids": list(self.keyframe_ids),
            "scene_id": self.scene_id,
            "entity_id": self.entity_id,
        }


@dataclass(frozen=True)
class Frame:
    """What the Timeline asks of every light at one moment, before the dimmer."""

    at: datetime
    segment: Segment
    progress: float  # eased 0..1 through the Transition into segment.next
    lights: dict[str, LightSetting]  # resolved Light Settings per entity_id


@dataclass(frozen=True)
class DimmerState:
    """Dimmer Level relative to the scene: -1..0 dims (−1 = off), 0 neutral, 0..1 Boost."""

    position: float = 0.0
