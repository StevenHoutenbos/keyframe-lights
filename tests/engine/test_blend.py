import pytest
from engine import color
from engine.blend import OFF_THRESHOLD, blend_settings
from engine.model import Capabilities, LightSetting

FULL = Capabilities(brightness=True, color_temp=True, color=True, min_kelvin=2000, max_kelvin=6500)
CT_ONLY = Capabilities(brightness=True, color_temp=True, min_kelvin=2200, max_kelvin=4000)
DIMMABLE = Capabilities(brightness=True)
ON_OFF = Capabilities(brightness=False)

EVENING = LightSetting(on=True, brightness=80, color_temp_kelvin=2700)
NIGHT = LightSetting(on=True, brightness=20, color_temp_kelvin=2200)
OFF = LightSetting(on=False, brightness=0.0)


def test_endpoints_are_the_settings():
    assert blend_settings(EVENING, NIGHT, 0, FULL) == EVENING
    assert blend_settings(EVENING, NIGHT, 1, FULL) == NIGHT


def test_t_is_clamped():
    assert blend_settings(EVENING, NIGHT, -0.3, FULL) == EVENING
    assert blend_settings(EVENING, NIGHT, 1.4, FULL) == NIGHT


def test_identical_settings_stay_put():
    for t in (0.1, 0.5, 0.9):
        assert blend_settings(EVENING, EVENING, t, FULL) == EVENING


@pytest.mark.parametrize(
    ("t", "lightness"),
    [
        (0.25, 0.75 * 91.685 + 0.25 * 51.837),
        (0.5, (91.685 + 51.837) / 2),
        (0.75, 0.25 * 91.685 + 0.75 * 51.837),
    ],
)
def test_2700k_80_to_2200k_20_looks_right(t, lightness):
    """Acceptance: brightness steps evenly in perceived lightness, CT evenly in mired."""
    result = blend_settings(EVENING, NIGHT, t, FULL)
    assert result.on is True
    assert result.rgb_color is None
    assert color.brightness_to_perceptual(result.brightness) == pytest.approx(lightness, abs=0.01)
    mired = (1 - t) * color.kelvin_to_mired(2700) + t * color.kelvin_to_mired(2200)
    assert result.color_temp_kelvin == round(color.mired_to_kelvin(mired))


def test_2700k_80_to_2200k_20_midpoint_values():
    mid = blend_settings(EVENING, NIGHT, 0.5, FULL)
    # Perceptual midpoint of 80 % and 20 % is ~43 %, not the linear 50 %.
    assert mid.brightness == pytest.approx(43.3, abs=0.05)
    assert mid.color_temp_kelvin == 2424
    quarters = [blend_settings(EVENING, NIGHT, t, FULL) for t in (0.25, 0.5, 0.75)]
    assert [q.brightness for q in quarters] == sorted((q.brightness for q in quarters), reverse=True)
    assert [q.color_temp_kelvin for q in quarters] == sorted(
        (q.color_temp_kelvin for q in quarters), reverse=True
    )


def test_dim_to_off():
    values = [blend_settings(EVENING, OFF, i / 100, FULL) for i in range(101)]
    brightness = [v.brightness for v in values]
    assert brightness == sorted(brightness, reverse=True)
    assert all(v.on for v in values[:-1])  # stays on (dimly) until the very end
    assert values[-1].on is False and values[-1].brightness == 0
    # Off side borrows the colour: no colour shift while dimming out.
    assert all(v.color_temp_kelvin == 2700 for v in values)
    # Perceptual: the last tenth of the Transition covers only the dimmest ~1 %.
    assert values[90].brightness < 1.1


def test_off_only_at_threshold():
    nearly_off = blend_settings(LightSetting(on=True, brightness=OFF_THRESHOLD * 0.9), OFF, 0, FULL)
    assert nearly_off.on is False
    dim = blend_settings(LightSetting(on=True, brightness=OFF_THRESHOLD * 2), OFF, 0, FULL)
    assert dim.on is True


def test_rise_from_off_uses_arriving_colour():
    result = blend_settings(OFF, NIGHT, 0.5, FULL)
    assert result.on is True
    assert result.color_temp_kelvin == 2200
    assert blend_settings(OFF, NIGHT, 0, FULL).on is False


def test_side_without_colour_borrows():
    plain = LightSetting(on=True, brightness=100)
    result = blend_settings(plain, NIGHT, 0.5, FULL)
    assert result.color_temp_kelvin == 2200


def test_neither_side_coloured():
    result = blend_settings(
        LightSetting(on=True, brightness=100), LightSetting(on=True, brightness=10), 0.5, FULL
    )
    assert result.color_temp_kelvin is None and result.rgb_color is None


def test_rgb_pairs_blend_in_oklab():
    red, blue = (
        LightSetting(on=True, brightness=50, rgb_color=(255, 0, 0)),
        LightSetting(on=True, brightness=50, rgb_color=(0, 0, 255)),
    )
    mid = blend_settings(red, blue, 0.5, FULL)
    assert mid.color_temp_kelvin is None
    lab_mid = [(x + y) / 2 for x, y in zip(color.rgb_to_oklab((255, 0, 0)), color.rgb_to_oklab((0, 0, 255)))]
    expected = color.oklab_to_rgb(tuple(lab_mid))
    # Same hue as the OKLab midpoint, rescaled so the peak channel stays at 255.
    scale = 255 / max(expected)
    assert mid.rgb_color == tuple(min(255, round(c * scale)) for c in expected)
    assert max(mid.rgb_color) == 255
    assert mid.brightness == pytest.approx(50)


def test_ct_to_rgb_blends_via_kelvin_to_rgb():
    red = LightSetting(on=True, brightness=60, rgb_color=(255, 0, 0))
    assert blend_settings(EVENING, red, 0, FULL).rgb_color == color.kelvin_to_rgb(2700)
    assert blend_settings(EVENING, red, 1, FULL).rgb_color == (255, 0, 0)
    mid = blend_settings(EVENING, red, 0.5, FULL)
    assert mid.color_temp_kelvin is None
    assert mid.rgb_color[0] == 255 and mid.rgb_color[1] < color.kelvin_to_rgb(2700)[1]


def test_respects_ct_only_capabilities():
    red = LightSetting(on=True, brightness=60, rgb_color=(255, 0, 0))
    mid = blend_settings(LightSetting(on=True, brightness=60, color_temp_kelvin=3500), red, 0.5, CT_ONLY)
    assert mid.rgb_color is None
    assert 2200 <= mid.color_temp_kelvin <= 4000


def test_respects_brightness_only_and_on_off():
    assert blend_settings(EVENING, NIGHT, 0.5, DIMMABLE).color_temp_kelvin is None
    on_off = blend_settings(LightSetting(on=True, brightness=100), OFF, 0.5, ON_OFF)
    assert on_off.on is True and on_off.brightness == 100
    assert blend_settings(LightSetting(on=True, brightness=100), OFF, 1, ON_OFF).on is False
