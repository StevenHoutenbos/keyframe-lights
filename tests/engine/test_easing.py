import pytest
from engine.easing import ease
from engine.model import EASING_PRESETS, EasingCurve


def _css_reference(points, t, steps=20000):
    """Brute-force CSS cubic-bezier: sample the curve densely and interpolate y at x = t."""
    x1, y1, x2, y2 = points

    def coord(p1, p2, s):
        return 3 * (1 - s) ** 2 * s * p1 + 3 * (1 - s) * s * s * p2 + s**3

    previous = (0.0, 0.0)
    for i in range(1, steps + 1):
        s = i / steps
        current = (coord(x1, x2, s), coord(y1, y2, s))
        if current[0] >= t:
            span = current[0] - previous[0]
            f = 0 if span == 0 else (t - previous[0]) / span
            return previous[1] + (current[1] - previous[1]) * f
        previous = current
    return 1.0


@pytest.mark.parametrize("preset", sorted(EASING_PRESETS))
def test_presets_end_at_zero_and_one(preset):
    curve = EasingCurve(preset=preset)
    assert ease(curve, 0.0) == 0.0
    assert ease(curve, 1.0) == 1.0


def test_linear_is_identity():
    for t in (0.1, 0.25, 0.5, 0.9):
        assert ease(EasingCurve(), t) == pytest.approx(t)


def test_t_is_clamped():
    curve = EasingCurve(preset="ease_in_out")
    assert ease(curve, -0.5) == 0.0
    assert ease(curve, 1.5) == 1.0


@pytest.mark.parametrize("preset", sorted(EASING_PRESETS))
@pytest.mark.parametrize("t", [0.05, 0.25, 0.5, 0.75, 0.95])
def test_presets_match_css_reference(preset, t):
    points = EASING_PRESETS[preset]
    assert ease(EasingCurve(preset=preset), t) == pytest.approx(_css_reference(points, t), abs=1e-3)


def test_preset_shapes():
    assert ease(EasingCurve(preset="ease_in_out"), 0.5) == pytest.approx(0.5, abs=1e-6)
    assert ease(EasingCurve(preset="ease_in"), 0.25) < 0.25
    assert ease(EasingCurve(preset="ease_out"), 0.25) > 0.25
    # ease_out is ease_in mirrored
    assert ease(EasingCurve(preset="ease_in"), 0.3) + ease(
        EasingCurve(preset="ease_out"), 0.7
    ) == pytest.approx(1)


def test_custom_bezier_wins_over_preset_and_may_overshoot():
    curve = EasingCurve(preset="linear", bezier=(0.3, 1.6, 0.7, 1.0))
    values = [ease(curve, i / 100) for i in range(101)]
    assert max(values) > 1.0
    assert values[-1] == 1.0
    assert ease(curve, 0.4) == pytest.approx(_css_reference(curve.bezier, 0.4), abs=1e-3)


def test_steep_custom_curve_converges():
    # Vertical start/end tangents: Newton's slope vanishes, bisection must take over.
    curve = EasingCurve(bezier=(0.0, 1.0, 0.0, 1.0))
    for t in (0.001, 0.01, 0.5, 0.999):
        assert ease(curve, t) == pytest.approx(_css_reference(curve.bezier, t), abs=2e-3)


def test_x_control_points_are_clamped_like_css():
    assert ease(EasingCurve(bezier=(-1.0, 0.0, 2.0, 1.0)), 0.3) == pytest.approx(
        ease(EasingCurve(bezier=(0.0, 0.0, 1.0, 1.0)), 0.3)
    )


def test_presets_are_monotonic():
    for preset in EASING_PRESETS:
        values = [ease(EasingCurve(preset=preset), i / 200) for i in range(201)]
        assert values == sorted(values)
