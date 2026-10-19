"""Dimmer Level maths. Neutral = the scene's own brightness."""

from __future__ import annotations

from .model import BoostColor, DimmerState, Frame, LightGroup


def neutral_brightness(frame: Frame) -> float:
    """Group brightness shown on the Group Light at neutral: mean brightness of lights
    that are on in the frame; 0 when none are."""
    raise NotImplementedError


def state_for_requested_brightness(frame: Frame, requested_pct: float) -> DimmerState:
    """DimmerState that makes the Group Light show requested_pct (0-100).
    Below neutral N: position = requested/N - 1. Above: (requested - N) / (100 - N)."""
    raise NotImplementedError


def displayed_brightness(frame: Frame, state: DimmerState) -> float:
    """Inverse of state_for_requested_brightness."""
    raise NotImplementedError


def apply_dimmer(frame: Frame, state: DimmerState, group: LightGroup) -> Frame:
    """Frame after the Dimmer Level.

    position < 0: each light's brightness = scene brightness * response(-position),
      response from group.dimmer_responses (piecewise-linear points (x, y)), default
      linear y = 1 - x. Lights reaching 0 are off.
    position > 0 (Boost): every light incl. those off in the scene goes from scene
      brightness toward 100 by `position`; colour stays the Timeline's, or blends toward
      4000K neutral white by `position` when group.boost_color is NEUTRAL_WHITE.
    """
    raise NotImplementedError
