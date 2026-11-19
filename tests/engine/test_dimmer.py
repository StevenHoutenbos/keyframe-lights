from datetime import UTC, datetime

import pytest
from engine import color
from engine.dimmer import (
    NEUTRAL_WHITE_KELVIN,
    apply_dimmer,
    dimmer_response,
    displayed_brightness,
    neutral_brightness,
    state_for_requested_brightness,
)
from engine.model import (
    BoostColor,
    Capabilities,
    DimmerState,
    Frame,
    Keyframe,
    KeyframeKind,
    LightGroup,
    LightSetting,
    ResolvedKeyframe,
    Segment,
)

# --- reference colour maths -------------------------------------------------
# engine.color is implemented separately; until it is, these reference formulas stand
# in for any function that still raises NotImplementedError. Tests only compare
# against engine.color's own output, so they hold for any correct implementation.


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
    import math

    t = kelvin / 100
    r = 255 if t <= 66 else 329.698727446 * (t - 60) ** -0.1332047592
    g = (
        99.4708025861 * math.log(t) - 161.1195681661
        if t <= 66
        else 288.1221695283 * (t - 60) ** -0.0755148492
    )
    b = 255 if t >= 66 else 0 if t <= 19 else 138.5177312231 * math.log(t - 10) - 305.0447927307
    return tuple(round(max(0, min(255, c))) for c in (r, g, b))


_REFERENCE = {
    "kelvin_to_mired": (_ref_kelvin_to_mired, (4000,)),
    "mired_to_kelvin": (_ref_kelvin_to_mired, (250,)),
    "rgb_to_oklab": (_ref_rgb_to_oklab, ((255, 128, 0),)),
    "oklab_to_rgb": (_ref_oklab_to_rgb, ((0.5, 0.0, 0.0),)),
    "kelvin_to_rgb": (_ref_kelvin_to_rgb, (4000,)),
}


@pytest.fixture(autouse=True)
def reference_color(monkeypatch):
    for name, (reference, probe_args) in _REFERENCE.items():
        try:
            getattr(color, name)(*probe_args)
        except NotImplementedError:
            monkeypatch.setattr(color, name, reference)


# --- helpers ----------------------------------------------------------------

_NOW = datetime(2026, 1, 1, 21, 0, tzinfo=UTC)
_KF = Keyframe(id="k", scene_id="s", kind=KeyframeKind.CLOCK)
_SEGMENT = Segment(
    previous=ResolvedKeyframe(keyframe=_KF, timeline_id="t", at=_NOW),
    next=ResolvedKeyframe(keyframe=_KF, timeline_id="t", at=_NOW),
)


def frame(**lights: LightSetting) -> Frame:
    return Frame(at=_NOW, segment=_SEGMENT, progress=0.0, lights={f"light.{k}": v for k, v in lights.items()})


def on(brightness, kelvin=None, rgb=None) -> LightSetting:
    return LightSetting(on=True, brightness=brightness, color_temp_kelvin=kelvin, rgb_color=rgb)


OFF = LightSetting(on=False)
GROUP = LightGroup(id="g", name="Group")


def night() -> Frame:
    """Night scene at 20 %: one lamp on, one off without colour, one off carrying a blended colour."""
    return frame(
        lamp=on(20, kelvin=2200),
        ceiling=OFF,
        strip=LightSetting(on=False, brightness=0, color_temp_kelvin=2700),
    )


# --- neutral point and Group Light brightness --------------------------------


def test_neutral_is_mean_of_on_lights():
    assert neutral_brightness(frame(a=on(20), b=on(60), c=OFF)) == pytest.approx(40)


def test_neutral_is_zero_when_all_off():
    assert neutral_brightness(frame(a=OFF, b=OFF)) == 0
    assert neutral_brightness(frame()) == 0


def test_requested_below_neutral_dims():
    f = frame(a=on(40))
    assert state_for_requested_brightness(f, 20).position == pytest.approx(-0.5)
    assert state_for_requested_brightness(f, 0).position == pytest.approx(-1)
    assert state_for_requested_brightness(f, 40).position == pytest.approx(0)


def test_requested_above_neutral_boosts():
    f = frame(a=on(40))
    assert state_for_requested_brightness(f, 70).position == pytest.approx(0.5)
    assert state_for_requested_brightness(f, 100).position == pytest.approx(1)


def test_requested_is_clamped():
    f = frame(a=on(40))
    assert state_for_requested_brightness(f, 150).position == pytest.approx(1)
    assert state_for_requested_brightness(f, -5).position == pytest.approx(-1)


def test_all_off_any_request_is_boost():
    f = frame(a=OFF, b=OFF)
    assert state_for_requested_brightness(f, 30).position == pytest.approx(0.3)
    assert state_for_requested_brightness(f, 0).position == 0
    assert displayed_brightness(f, DimmerState(0.3)) == pytest.approx(30)
    assert displayed_brightness(f, DimmerState(-0.5)) == 0


def test_neutral_at_full_can_only_dim():
    f = frame(a=on(100))
    assert state_for_requested_brightness(f, 100).position == pytest.approx(0)
    assert state_for_requested_brightness(f, 25).position == pytest.approx(-0.75)
    assert displayed_brightness(f, DimmerState(0.6)) == pytest.approx(100)


@pytest.mark.parametrize(
    "f",
    [frame(a=on(20), b=OFF), frame(a=on(55), b=on(5)), frame(a=OFF), frame(a=on(100))],
    ids=["night", "mixed", "all_off", "full"],
)
@pytest.mark.parametrize("requested", [0, 0.5, 10, 20, 33.3, 50, 87.5, 99, 100])
def test_requested_displayed_round_trip(f, requested):
    state = state_for_requested_brightness(f, requested)
    assert -1 <= state.position <= 1
    expected = requested if neutral_brightness(f) > 0 or requested > 0 else 0
    assert displayed_brightness(f, state) == pytest.approx(expected)


@pytest.mark.parametrize("position", [-1, -0.7, -0.2, 0, 0.3, 1])
def test_displayed_requested_round_trip(position):
    f = frame(a=on(30), b=on(50))
    state = state_for_requested_brightness(f, displayed_brightness(f, DimmerState(position)))
    assert state.position == pytest.approx(position)


# --- below neutral ----------------------------------------------------------


def test_neutral_returns_frame_unchanged():
    f = night()
    assert apply_dimmer(f, DimmerState(0), GROUP) == f


def test_default_response_is_linear_and_keeps_colour():
    f = frame(a=on(80, kelvin=2700), b=on(40, rgb=(255, 0, 0)), c=OFF)
    dimmed = apply_dimmer(f, DimmerState(-0.25), GROUP).lights
    assert dimmed["light.a"] == on(60, kelvin=2700)
    assert dimmed["light.b"] == on(30, rgb=(255, 0, 0))
    assert dimmed["light.c"] == OFF


def test_dimmed_mean_matches_displayed_brightness():
    f = frame(a=on(80), b=on(20), c=OFF)
    state = state_for_requested_brightness(f, 15)
    dimmed = apply_dimmer(f, state, GROUP).lights
    assert (dimmed["light.a"].brightness + dimmed["light.b"].brightness) / 2 == pytest.approx(15)
    assert displayed_brightness(f, state) == pytest.approx(15)


def test_bottom_of_dimmer_is_all_off():
    f = frame(a=on(80, kelvin=2700), b=on(20))
    dimmed = apply_dimmer(f, DimmerState(-1), GROUP).lights
    assert all(s.on is False and s.brightness == 0 for s in dimmed.values())
    assert dimmed["light.a"].color_temp_kelvin == 2700


def test_near_zero_brightness_is_off():
    dimmed = apply_dimmer(frame(a=on(10)), DimmerState(-0.999), GROUP).lights
    assert dimmed["light.a"].on is False


def test_custom_response_lets_lights_drop_out_early():
    group = LightGroup(id="g", name="G", dimmer_responses={"light.accent": ((0, 1), (0.5, 0))})
    f = frame(accent=on(60), main=on(60))
    quarter = apply_dimmer(f, DimmerState(-0.25), group).lights
    assert quarter["light.accent"].brightness == pytest.approx(30)
    assert quarter["light.main"].brightness == pytest.approx(45)
    half = apply_dimmer(f, DimmerState(-0.6), group).lights
    assert half["light.accent"].on is False
    assert half["light.main"].brightness == pytest.approx(24)


def test_response_points_are_sorted_and_clamped_outside():
    points = ((0.8, 0.1), (0.2, 0.9))
    assert dimmer_response(points, 0.1) == pytest.approx(0.9)
    assert dimmer_response(points, 0.5) == pytest.approx(0.5)
    assert dimmer_response(points, 0.95) == pytest.approx(0.1)
    assert dimmer_response(points, 1.0) == 0  # position -1 is always off
    assert dimmer_response(None, 0.3) == pytest.approx(0.7)
    assert dimmer_response((), 0.3) == pytest.approx(0.7)


# --- Boost ------------------------------------------------------------------


def test_night_at_20_slider_to_100_turns_all_lights_full():
    f = night()
    assert displayed_brightness(f, DimmerState(0)) == pytest.approx(20)
    state = state_for_requested_brightness(f, 100)
    boosted = apply_dimmer(f, state, GROUP).lights
    assert all(s.on and s.brightness == pytest.approx(100) for s in boosted.values())
    assert boosted["light.lamp"].color_temp_kelvin == 2200  # Timeline colour kept
    assert boosted["light.strip"].color_temp_kelvin == 2700  # off light keeps its frame colour
    assert boosted["light.ceiling"].color_temp_kelvin == 2200  # no colour: group mean


def test_boost_moves_linearly_toward_full():
    f = night()
    state = state_for_requested_brightness(f, 60)
    assert state.position == pytest.approx(0.5)
    boosted = apply_dimmer(f, state, GROUP).lights
    assert boosted["light.lamp"].brightness == pytest.approx(60)
    assert boosted["light.ceiling"] == on(50, kelvin=2200)
    assert boosted["light.strip"] == on(50, kelvin=2700)


def test_boost_from_all_off_uses_neutral_white_without_colour_info():
    f = frame(a=OFF, b=LightSetting(on=False, rgb_color=(255, 0, 0)))
    boosted = apply_dimmer(f, state_for_requested_brightness(f, 30), GROUP).lights
    assert boosted["light.a"] == on(30, kelvin=NEUTRAL_WHITE_KELVIN)
    assert boosted["light.b"] == on(30, rgb=(255, 0, 0))


def test_tiny_boost_leaves_off_lights_off():
    boosted = apply_dimmer(night(), DimmerState(0.0001), GROUP).lights
    assert boosted["light.ceiling"].on is False
    assert boosted["light.lamp"].on is True


def test_group_mean_colour_mired_for_ct_lights():
    f = frame(a=on(50, kelvin=2000), b=on(50, kelvin=4000), c=OFF)
    boosted = apply_dimmer(f, DimmerState(1), GROUP).lights
    expected = color.mired_to_kelvin((color.kelvin_to_mired(2000) + color.kelvin_to_mired(4000)) / 2)
    assert boosted["light.c"].color_temp_kelvin == round(expected)


def test_group_mean_colour_oklab_when_any_rgb():
    f = frame(a=on(50, rgb=(255, 0, 0)), b=on(50, kelvin=4000), c=OFF)
    boosted = apply_dimmer(f, DimmerState(1), GROUP).lights
    labs = [color.rgb_to_oklab((255, 0, 0)), color.rgb_to_oklab(color.kelvin_to_rgb(4000))]
    expected = color.oklab_to_rgb(tuple((p + q) / 2 for p, q in zip(*labs, strict=True)))
    assert boosted["light.c"].rgb_color == expected
    assert boosted["light.c"].color_temp_kelvin is None


def test_boost_toward_neutral_white_ct():
    group = LightGroup(id="g", name="G", boost_color=BoostColor.NEUTRAL_WHITE)
    f = frame(a=on(20, kelvin=2200))
    full = apply_dimmer(f, DimmerState(1), group).lights["light.a"]
    assert full == on(100, kelvin=NEUTRAL_WHITE_KELVIN)
    half = apply_dimmer(f, DimmerState(0.5), group).lights["light.a"]
    mid = (color.kelvin_to_mired(2200) + color.kelvin_to_mired(NEUTRAL_WHITE_KELVIN)) / 2
    assert half.color_temp_kelvin == round(color.mired_to_kelvin(mid))


def test_boost_toward_neutral_white_rgb():
    group = LightGroup(id="g", name="G", boost_color=BoostColor.NEUTRAL_WHITE)
    f = frame(a=on(20, rgb=(255, 0, 0)))
    full = apply_dimmer(f, DimmerState(1), group).lights["light.a"]
    white = color.kelvin_to_rgb(NEUTRAL_WHITE_KELVIN)
    assert all(abs(p - q) <= 1 for p, q in zip(full.rgb_color, white, strict=True))
    assert apply_dimmer(f, DimmerState(0.3), GROUP).lights["light.a"].rgb_color == (255, 0, 0)


def test_boost_keeps_brightness_only_lights_colourless():
    group = LightGroup(id="g", name="G", boost_color=BoostColor.NEUTRAL_WHITE)
    boosted = apply_dimmer(frame(a=on(40)), DimmerState(0.5), group).lights["light.a"]
    assert boosted == on(70)


# --- limited to what each light can show ---------------------------------------

DIMMABLE = Capabilities(brightness=True)
ON_OFF = Capabilities(brightness=False)
CT_ONLY = Capabilities(brightness=True, color_temp=True, min_kelvin=2200, max_kelvin=3500)


def test_boost_switching_on_a_brightness_only_light_gives_it_no_colour():
    """An off light without colour support must not pick up the group's mean colour:
    it would report no colour and look manually changed forever."""
    f = frame(lamp=on(20, kelvin=2200), ceiling=OFF)
    boosted = apply_dimmer(f, DimmerState(0.5), GROUP, {"light.ceiling": DIMMABLE}).lights
    assert boosted["light.ceiling"] == on(50)
    assert boosted["light.lamp"].color_temp_kelvin == 2200  # no capabilities given: unchanged


def test_boost_toward_neutral_white_stays_in_the_lights_kelvin_range():
    group = LightGroup(id="g", name="G", boost_color=BoostColor.NEUTRAL_WHITE)
    boosted = apply_dimmer(frame(a=on(20, kelvin=2200)), DimmerState(1), group, {"light.a": CT_ONLY}).lights
    assert boosted["light.a"] == on(100, kelvin=3500)


def test_dimming_an_on_off_light_keeps_it_at_full_until_off():
    f = frame(a=on(100))
    caps = {"light.a": ON_OFF}
    assert apply_dimmer(f, DimmerState(-0.5), GROUP, caps).lights["light.a"] == on(100)
    assert apply_dimmer(f, DimmerState(-1), GROUP, caps).lights["light.a"].on is False


def test_boosting_an_on_off_light_reports_full():
    f = frame(a=OFF, b=on(40))
    assert apply_dimmer(f, DimmerState(0.5), GROUP, {"light.a": ON_OFF}).lights["light.a"] == on(100)
