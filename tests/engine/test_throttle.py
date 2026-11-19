import itertools
import math

import pytest
from engine import color
from engine.model import Capabilities, LightSetting
from engine.throttle import (
    BRIGHTNESS_THRESHOLD,
    MIN_ON_BRIGHTNESS_PCT,
    MIN_STEP_INTERVAL_S,
    MIRED_THRESHOLD,
    OKLAB_THRESHOLD,
    is_visible_change,
    service_call,
    small_steps,
)

# --- reference colour maths -------------------------------------------------
# engine.color is implemented separately; until it is, these reference formulas stand
# in for any function that still raises NotImplementedError. Tests only compare
# against engine.color's own output, so they hold for any correct implementation.

_DELTA = 6 / 29


def _ref_brightness_to_perceptual(pct):
    y = pct / 100
    f = y ** (1 / 3) if y > _DELTA**3 else y / (3 * _DELTA**2) + 4 / 29
    return 116 * f - 16


def _ref_perceptual_to_brightness(lightness):
    f = (lightness + 16) / 116
    y = f**3 if f > _DELTA else 3 * _DELTA**2 * (f - 4 / 29)
    return 100 * y


def _ref_kelvin_to_mired(kelvin):
    return 1_000_000 / kelvin


def _srgb_to_linear(c):
    c /= 255
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def _linear_to_srgb(c):
    c = max(0.0, min(1.0, c))
    return round(255 * (12.92 * c if c <= 0.0031308 else 1.055 * c ** (1 / 2.4) - 0.055))


def _ref_rgb_to_oklab(rgb):
    r, g, b = (_srgb_to_linear(c) for c in rgb)
    l_ = (0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b) ** (1 / 3)
    m_ = (0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b) ** (1 / 3)
    s_ = (0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b) ** (1 / 3)
    return (
        0.2104542553 * l_ + 0.7936177850 * m_ - 0.0040720468 * s_,
        1.9779984951 * l_ - 2.4285922050 * m_ + 0.4505937099 * s_,
        0.0259040371 * l_ + 0.7827717662 * m_ - 0.8086757660 * s_,
    )


def _ref_oklab_to_rgb(lab):
    lightness, a, b = lab
    l_ = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3
    m_ = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3
    s_ = (lightness - 0.0894841775 * a - 1.2914855480 * b) ** 3
    return (
        _linear_to_srgb(4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_),
        _linear_to_srgb(-1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_),
        _linear_to_srgb(-0.0041960863 * l_ - 0.7034186147 * m_ + 1.7076147010 * s_),
    )


def _ref_kelvin_to_rgb(kelvin):
    t = kelvin / 100
    r = 255 if t <= 66 else 329.698727446 * (t - 60) ** -0.1332047592
    g = (
        99.4708025861 * math.log(t) - 161.1195681661
        if t <= 66
        else 288.1221695283 * (t - 60) ** -0.0755148492
    )
    b = 255 if t >= 66 else 0 if t <= 19 else 138.5177312231 * math.log(t - 10) - 305.0447927307
    return tuple(round(max(0, min(255, c))) for c in (r, g, b))


def _ref_rgb_to_kelvin(rgb):
    lab = color.rgb_to_oklab(rgb)
    return min(
        range(1000, 12001, 10), key=lambda k: math.dist(lab, color.rgb_to_oklab(color.kelvin_to_rgb(k)))
    )


_REFERENCE = {
    "brightness_to_perceptual": (_ref_brightness_to_perceptual, (50,)),
    "perceptual_to_brightness": (_ref_perceptual_to_brightness, (50,)),
    "kelvin_to_mired": (_ref_kelvin_to_mired, (4000,)),
    "mired_to_kelvin": (_ref_kelvin_to_mired, (250,)),
    "rgb_to_oklab": (_ref_rgb_to_oklab, ((255, 128, 0),)),
    "oklab_to_rgb": (_ref_oklab_to_rgb, ((0.5, 0.0, 0.0),)),
    "kelvin_to_rgb": (_ref_kelvin_to_rgb, (4000,)),
    "rgb_to_kelvin": (_ref_rgb_to_kelvin, ((255, 200, 150),)),
}


@pytest.fixture(autouse=True)
def reference_color(monkeypatch):
    for name, (reference, probe_args) in _REFERENCE.items():
        try:
            getattr(color, name)(*probe_args)
        except NotImplementedError:
            monkeypatch.setattr(color, name, reference)


# --- helpers ----------------------------------------------------------------


def on(brightness, kelvin=None, rgb=None) -> LightSetting:
    return LightSetting(on=True, brightness=brightness, color_temp_kelvin=kelvin, rgb_color=rgb)


OFF = LightSetting(on=False)
CT = Capabilities(color_temp=True, min_kelvin=2200, max_kelvin=6500)
RGB = Capabilities(color=True)
FULL = Capabilities(color_temp=True, color=True, min_kelvin=2000, max_kelvin=6500)


def brightness_at_lightness_offset(pct, offset):
    return color.perceptual_to_brightness(color.brightness_to_perceptual(pct) + offset)


def kelvin_at_mired_offset(kelvin, offset):
    return round(color.mired_to_kelvin(color.kelvin_to_mired(kelvin) + offset))


# --- is_visible_change ------------------------------------------------------


def test_nothing_sent_yet_is_visible():
    assert is_visible_change(None, OFF)
    assert is_visible_change(None, on(50))


def test_on_off_change_is_always_visible():
    assert is_visible_change(on(0.1), OFF)
    assert is_visible_change(OFF, on(0.1))


def test_off_to_off_is_not_visible():
    assert not is_visible_change(OFF, LightSetting(on=False, brightness=0, color_temp_kelvin=2700))


def test_brightness_threshold_is_in_perceived_lightness():
    assert not is_visible_change(on(50), on(brightness_at_lightness_offset(50, 0.5 * BRIGHTNESS_THRESHOLD)))
    assert is_visible_change(on(50), on(brightness_at_lightness_offset(50, 1.5 * BRIGHTNESS_THRESHOLD)))
    # the same 0.5 % step is visible near the bottom but not near the top
    assert is_visible_change(on(1), on(1.5))
    assert not is_visible_change(on(90), on(90.5))


def test_colour_temperature_threshold_is_in_mired():
    assert not is_visible_change(on(50, kelvin=2700), on(50, kelvin=kelvin_at_mired_offset(2700, 2)))
    assert is_visible_change(on(50, kelvin=2700), on(50, kelvin=kelvin_at_mired_offset(2700, 4)))


def test_rgb_threshold_is_oklab_distance():
    a, near, far = (200, 100, 50), (200, 100, 51), (200, 110, 50)
    assert math.dist(color.rgb_to_oklab(a), color.rgb_to_oklab(near)) < OKLAB_THRESHOLD
    assert math.dist(color.rgb_to_oklab(a), color.rgb_to_oklab(far)) > OKLAB_THRESHOLD
    assert not is_visible_change(on(50, rgb=a), on(50, rgb=near))
    assert is_visible_change(on(50, rgb=a), on(50, rgb=far))


def test_ct_versus_rgb_compares_in_oklab():
    rgb = color.kelvin_to_rgb(4000)
    assert not is_visible_change(on(50, kelvin=4000), on(50, rgb=rgb))
    assert is_visible_change(on(50, kelvin=4000), on(50, rgb=(255, 0, 0)))


def test_colour_appearing_is_visible():
    assert is_visible_change(on(50), on(50, kelvin=2700))


def test_colour_tolerance_widens_only_the_colour_threshold():
    ct = on(50, kelvin=2700)
    assert is_visible_change(ct, on(50, kelvin=kelvin_at_mired_offset(2700, 4)))
    assert not is_visible_change(ct, on(50, kelvin=kelvin_at_mired_offset(2700, 4)), colour_tolerance=3)
    assert is_visible_change(ct, on(50, kelvin=kelvin_at_mired_offset(2700, 10)), colour_tolerance=3)
    brighter = on(brightness_at_lightness_offset(50, 1.5 * BRIGHTNESS_THRESHOLD), kelvin=2700)
    assert is_visible_change(ct, brighter, colour_tolerance=3)
    assert is_visible_change(on(50), ct, colour_tolerance=3)  # colour appearing


# --- service_call -----------------------------------------------------------


def test_off_target_turns_off_with_transition():
    assert service_call(OFF, CT, 30) == ("turn_off", {"transition": 30})
    assert service_call(on(0), CT, 2) == ("turn_off", {"transition": 2})


def test_turn_on_colour_temperature_light():
    assert service_call(on(42.26, kelvin=2700), CT, 30) == (
        "turn_on",
        {"brightness_pct": 42.3, "color_temp_kelvin": 2700, "transition": 30},
    )


def test_kelvin_is_clamped_to_light_range():
    assert service_call(on(50, kelvin=1800), CT, 1)[1]["color_temp_kelvin"] == 2200
    assert service_call(on(50, kelvin=9000), CT, 1)[1]["color_temp_kelvin"] == 6500


def test_rgb_on_colour_light():
    assert service_call(on(50, rgb=(255, 0, 0)), FULL, 5) == (
        "turn_on",
        {"brightness_pct": 50, "rgb_color": (255, 0, 0), "transition": 5},
    )


def test_ct_on_full_colour_light_stays_ct():
    assert service_call(on(50, kelvin=3000), FULL, 5)[1]["color_temp_kelvin"] == 3000


def test_ct_on_rgb_only_light_becomes_rgb():
    data = service_call(on(50, kelvin=3000), RGB, 5)[1]
    assert data["rgb_color"] == tuple(color.kelvin_to_rgb(3000))
    assert "color_temp_kelvin" not in data


def test_rgb_on_ct_only_light_becomes_nearest_ct():
    data = service_call(on(50, rgb=(255, 180, 120)), CT, 5)[1]
    expected = max(2200, min(6500, round(color.rgb_to_kelvin((255, 180, 120)))))
    assert data["color_temp_kelvin"] == expected
    assert "rgb_color" not in data


def test_brightness_only_light_gets_no_colour():
    assert service_call(on(50, kelvin=2700), Capabilities(), 5) == (
        "turn_on",
        {"brightness_pct": 50, "transition": 5},
    )


def test_on_off_only_light_gets_no_brightness():
    assert service_call(on(100), Capabilities(brightness=False), 5) == ("turn_on", {"transition": 5})


def test_tiny_brightness_never_rounds_to_off():
    service, data = service_call(on(0.1), CT, 5)
    assert service == "turn_on"
    assert data["brightness_pct"] == MIN_ON_BRIGHTNESS_PCT
    assert round(data["brightness_pct"] * 255 / 100) >= 1  # HA's own conversion


# --- small_steps ------------------------------------------------------------


def _assert_timing(steps, interval_s):
    delays = [d for d, _ in steps]
    assert delays[0] == 0
    assert all(b - a >= MIN_STEP_INTERVAL_S - 1e-9 for a, b in itertools.pairwise(delays))
    assert delays[-1] < interval_s


def test_brightness_steps_are_just_above_threshold():
    last, target = on(20, kelvin=2700), on(30, kelvin=2700)
    steps = small_steps(last, target, 300)
    _assert_timing(steps, 300)
    assert steps[-1][1] == target
    lightness = [color.brightness_to_perceptual(s.brightness) for s in [last] + [s for _, s in steps]]
    gaps = [b - a for a, b in itertools.pairwise(lightness)]
    assert len(steps) == math.floor(lightness[-1] - lightness[0])
    assert all(BRIGHTNESS_THRESHOLD - 1e-6 <= g < 2 * BRIGHTNESS_THRESHOLD for g in gaps)
    assert all(s.color_temp_kelvin == 2700 for _, s in steps)


def test_mired_steps_are_just_above_threshold():
    last, target = on(50, kelvin=2200), on(50, kelvin=4000)
    steps = small_steps(last, target, 600)
    _assert_timing(steps, 600)
    assert steps[-1][1] == target
    mireds = [color.kelvin_to_mired(s.color_temp_kelvin) for s in [last] + [s for _, s in steps]]
    gaps = [a - b for a, b in itertools.pairwise(mireds)]
    # kelvin is an int: at 2200 K one kelvin is ~0.2 mired, so allow that much rounding
    assert all(MIRED_THRESHOLD - 0.25 <= g < 2 * MIRED_THRESHOLD for g in gaps)


def test_rgb_steps_move_in_oklab():
    last, target = on(50, rgb=(255, 0, 0)), on(50, rgb=(0, 0, 255))
    steps = small_steps(last, target, 600)
    assert steps[-1][1] == target
    labs = [color.rgb_to_oklab(s.rgb_color) for s in [last] + [s for _, s in steps]]
    gaps = [math.dist(a, b) for a, b in itertools.pairwise(labs)]
    assert all(OKLAB_THRESHOLD * 0.5 <= g < 3 * OKLAB_THRESHOLD for g in gaps)


def test_step_count_is_capped_by_interval():
    steps = small_steps(on(1), on(100), 10)
    assert len(steps) == 10
    _assert_timing(steps, 10)
    assert steps[-1] == (9, on(100))


def test_invisible_change_is_one_immediate_step():
    target = on(50.1)
    assert small_steps(on(50), target, 30) == [(0.0, target)]


def test_on_off_change_is_one_immediate_step():
    assert small_steps(on(50), OFF, 30) == [(0.0, OFF)]
    assert small_steps(OFF, on(50), 30) == [(0.0, on(50))]
