"""Turning a Light Group + moment into a Frame (Timeline output before the dimmer)."""

from __future__ import annotations

from datetime import date, datetime, timedelta

from . import timeline
from .blend import blend_settings
from .easing import ease
from .model import Capabilities, Frame, LightGroup, Location, Scene, Segment, TransitionKind
from .scene import resolve_light_setting


def transition_progress(segment: Segment, now: datetime) -> float:
    """Linear progress 0..1 into segment.next per its Transition (Blend: whole gap;
    Fade: holds 0 until next.at - fade_minutes, clipped to the gap), before easing."""
    start, end = segment.previous.at, segment.next.at
    transition = segment.next.keyframe.transition
    if transition.kind is TransitionKind.FADE:
        start = max(start, end - timedelta(minutes=transition.fade_minutes))
    if now >= end:
        return 1.0
    if now <= start:
        return 0.0
    return (now - start) / (end - start)


def frame_for_segment(
    group: LightGroup, segment: Segment, now: datetime, capabilities: dict[str, Capabilities]
) -> Frame:
    """Frame for every light in group.lights: resolve both scenes, ease, blend.

    A keyframe whose scene is missing from group.scenes (validation reports it as
    unknown_scene) uses the other keyframe's scene; with both missing, an empty Scene
    (every light on at 100 %).
    """
    progress = ease(segment.next.keyframe.transition.easing, transition_progress(segment, now))
    previous_scene = group.scenes.get(segment.previous.keyframe.scene_id)
    next_scene = group.scenes.get(segment.next.keyframe.scene_id)
    empty = Scene(id="", name="")
    previous_scene = previous_scene or next_scene or empty
    next_scene = next_scene or previous_scene
    lights = {}
    for entity_id in group.lights:
        caps = capabilities.get(entity_id) or Capabilities()
        lights[entity_id] = blend_settings(
            resolve_light_setting(previous_scene, entity_id, caps),
            resolve_light_setting(next_scene, entity_id, caps),
            progress,
            caps,
        )
    return Frame(at=now, segment=segment, progress=progress, lights=lights)


def evaluate_group(
    group: LightGroup,
    now: datetime,
    location: Location,
    capabilities: dict[str, Capabilities],
    override_id: str | None = None,
    override_day: date | None = None,
) -> Frame | None:
    """timeline.segment_at + frame_for_segment. None when the group has no keyframes."""
    segment = timeline.segment_at(group, now, location, override_id=override_id, override_day=override_day)
    if segment is None:
        return None
    return frame_for_segment(group, segment, now, capabilities)
