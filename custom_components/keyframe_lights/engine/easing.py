"""Easing Curves: cubic bézier timing functions (CSS cubic-bezier semantics)."""

from __future__ import annotations

from .model import EasingCurve

_EPSILON = 1e-7


def _bezier(p1: float, p2: float, s: float) -> float:
    """One coordinate of a cubic bézier with end points 0 and 1, at parameter s."""
    return 3 * (1 - s) ** 2 * s * p1 + 3 * (1 - s) * s * s * p2 + s**3


def _bezier_slope(p1: float, p2: float, s: float) -> float:
    return 3 * (1 - s) ** 2 * p1 + 6 * (1 - s) * s * (p2 - p1) + 3 * s * s * (1 - p2)


def _solve_s(x1: float, x2: float, x: float) -> float:
    """Bézier parameter s with x(s) = x: Newton's method, bisection as fallback."""
    s = x
    for _ in range(8):
        error = _bezier(x1, x2, s) - x
        if abs(error) < _EPSILON:
            return s
        slope = _bezier_slope(x1, x2, s)
        if abs(slope) < 1e-6:
            break
        s -= error / slope
        if not 0.0 <= s <= 1.0:
            break
    low, high = 0.0, 1.0
    s = x
    for _ in range(60):
        value = _bezier(x1, x2, s)
        if abs(value - x) < _EPSILON:
            break
        if value < x:
            low = s
        else:
            high = s
        s = (low + high) / 2
    return s


def ease(curve: EasingCurve, t: float) -> float:
    """Map linear progress t (0..1, clamped) through the curve; returns eased 0..1.

    Like CSS, x1/x2 are clamped to 0..1 so x(s) is monotonic; y1/y2 may overshoot,
    so a custom curve can return values slightly outside 0..1 between the ends.
    """
    t = min(max(t, 0.0), 1.0)
    if t in (0.0, 1.0):
        return t
    x1, y1, x2, y2 = curve.control_points
    x1 = min(max(x1, 0.0), 1.0)
    x2 = min(max(x2, 0.0), 1.0)
    if x1 == y1 and x2 == y2:
        return t
    return _bezier(y1, y2, _solve_s(x1, x2, t))
