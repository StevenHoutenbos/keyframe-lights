import pytest
from engine import color
from engine.model import LightSetting


def test_perceptual_brightness_matches_cie_lstar():
    assert color.brightness_to_perceptual(0) == 0
    assert color.brightness_to_perceptual(100) == pytest.approx(100)
    assert color.brightness_to_perceptual(18.42) == pytest.approx(50, abs=0.05)  # mid grey
    assert color.brightness_to_perceptual(0.5) == pytest.approx(0.005 * 24389 / 27)  # linear toe


@pytest.mark.parametrize("pct", [0, 0.01, 0.5, 0.885, 1, 20, 50, 80, 100])
def test_perceptual_round_trip(pct):
    assert color.perceptual_to_brightness(color.brightness_to_perceptual(pct)) == pytest.approx(pct, abs=1e-9)


def test_perceptual_clamps_input():
    assert color.brightness_to_perceptual(150) == pytest.approx(100)
    assert color.brightness_to_perceptual(-5) == 0
    assert color.perceptual_to_brightness(120) == pytest.approx(100)


def test_mired():
    assert color.kelvin_to_mired(2500) == 400
    assert color.mired_to_kelvin(400) == 2500
    assert color.mired_to_kelvin(color.kelvin_to_mired(2700)) == pytest.approx(2700)


def test_kelvin_to_rgb_runs_warm_to_cool():
    warm, neutral, cool = color.kelvin_to_rgb(2200), color.kelvin_to_rgb(6500), color.kelvin_to_rgb(10000)
    assert warm[0] == 255 and warm[0] > warm[1] > warm[2]
    assert min(neutral) >= 245  # ~ white
    assert cool[2] == 255 and cool[2] > cool[0]
    blues = [color.kelvin_to_rgb(k)[2] for k in range(1500, 6600, 250)]
    assert blues == sorted(blues)


def test_kelvin_to_rgb_matches_reference_values():
    # Black-body sRGB (Mitchell Charity / Tanner Helland tables), loosely.
    assert color.kelvin_to_rgb(2700) == pytest.approx((255, 169, 87), abs=8)
    assert color.kelvin_to_rgb(4000) == pytest.approx((255, 209, 163), abs=8)


def test_kelvin_to_rgb_clamps_range():
    assert color.kelvin_to_rgb(500) == color.kelvin_to_rgb(color.MIN_KELVIN)
    assert color.kelvin_to_rgb(40000) == color.kelvin_to_rgb(color.MAX_KELVIN)


@pytest.mark.parametrize("kelvin", [1500, 2000, 2200, 2700, 3000, 4000, 5000, 6500, 9000])
def test_rgb_to_kelvin_inverts_kelvin_to_rgb(kelvin):
    assert color.rgb_to_kelvin(color.kelvin_to_rgb(kelvin)) == pytest.approx(kelvin, rel=0.015)


def test_rgb_to_kelvin_of_colours():
    assert color.rgb_to_kelvin((255, 255, 255)) == pytest.approx(6500, rel=0.02)
    assert color.rgb_to_kelvin((255, 0, 0)) == pytest.approx(color.MIN_KELVIN, rel=0.02)
    assert color.rgb_to_kelvin((0, 0, 255)) == pytest.approx(color.MAX_KELVIN, rel=0.02)
    assert color.rgb_to_kelvin((255, 120, 0)) < color.rgb_to_kelvin((255, 200, 120))
    assert color.rgb_to_kelvin((0, 0, 0)) == color.WARM_WHITE_KELVIN


def test_oklab_reference_values():
    assert color.rgb_to_oklab((255, 255, 255)) == pytest.approx((1.0, 0.0, 0.0), abs=1e-4)
    assert color.rgb_to_oklab((0, 0, 0)) == pytest.approx((0.0, 0.0, 0.0), abs=1e-9)
    # Ottosson's sRGB red
    assert color.rgb_to_oklab((255, 0, 0)) == pytest.approx((0.62796, 0.22486, 0.12585), abs=1e-4)


@pytest.mark.parametrize(
    "rgb", [(0, 0, 0), (255, 255, 255), (12, 200, 77), (255, 0, 0), (1, 2, 3), (90, 30, 250)]
)
def test_oklab_round_trip(rgb):
    assert color.oklab_to_rgb(color.rgb_to_oklab(rgb)) == rgb


def test_oklab_to_rgb_clips_out_of_gamut():
    assert all(0 <= c <= 255 for c in color.oklab_to_rgb((0.7, 0.4, -0.4)))


def test_display_rgb_off_is_black():
    assert color.display_rgb(LightSetting(on=False, brightness=80, color_temp_kelvin=2700)) == (0, 0, 0)
    assert color.display_rgb(LightSetting(on=True, brightness=0)) == (0, 0, 0)


def test_display_rgb_full_brightness_is_the_colour():
    assert color.display_rgb(LightSetting(on=True, brightness=100, rgb_color=(10, 20, 250))) == (10, 20, 250)
    assert color.display_rgb(LightSetting(on=True, brightness=100, color_temp_kelvin=4000)) == (
        color.kelvin_to_rgb(4000)
    )


def test_display_rgb_without_colour_is_warm_white():
    assert color.display_rgb(LightSetting(on=True, brightness=100)) == color.kelvin_to_rgb(
        color.WARM_WHITE_KELVIN
    )


def test_display_rgb_dims_perceptually():
    white = (255, 255, 255)
    assert color.display_rgb(LightSetting(on=True, brightness=100, rgb_color=white)) == white
    twenty = color.display_rgb(LightSetting(on=True, brightness=20, rgb_color=white))
    one = color.display_rgb(LightSetting(on=True, brightness=1, rgb_color=white))
    # 20 % light output has L* ~52: the swatch is about half as light, not a fifth.
    assert 115 <= twenty[0] <= 130
    assert 0 < one[0] < twenty[0]
    dim_warm = color.display_rgb(LightSetting(on=True, brightness=30, color_temp_kelvin=2200))
    assert dim_warm[0] > dim_warm[1] > dim_warm[2]
