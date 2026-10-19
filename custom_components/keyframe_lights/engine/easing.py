"""Easing Curves: cubic bézier timing functions (CSS cubic-bezier semantics)."""

from __future__ import annotations

from .model import EasingCurve


def ease(curve: EasingCurve, t: float) -> float:
    """Map linear progress t (0..1, clamped) through the curve; returns eased 0..1."""
    raise NotImplementedError
