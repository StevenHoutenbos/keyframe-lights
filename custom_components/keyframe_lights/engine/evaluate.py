"""Turning a Light Group + moment into a Frame (Timeline output before the dimmer)."""

from __future__ import annotations

from datetime import datetime

from .model import Capabilities, Frame, LightGroup, Location, Segment


def transition_progress(segment: Segment, now: datetime) -> float:
    """Linear progress 0..1 into segment.next per its Transition (Blend: whole gap;
    Fade: holds 0 until next.at - fade_minutes, clipped to the gap), before easing."""
    raise NotImplementedError


def frame_for_segment(
    group: LightGroup, segment: Segment, now: datetime, capabilities: dict[str, Capabilities]
) -> Frame:
    """Frame for every light in group.lights: resolve both scenes, ease, blend."""
    raise NotImplementedError


def evaluate_group(
    group: LightGroup,
    now: datetime,
    location: Location,
    capabilities: dict[str, Capabilities],
    override_id: str | None = None,
    override_day=None,
) -> Frame | None:
    """timeline.segment_at + frame_for_segment. None when the group has no keyframes."""
    raise NotImplementedError
