"""Colour and brightness maths: perceptual brightness, mired, OKLab, conversions."""

from __future__ import annotations

import math

from .model import LightSetting

# Colour shown for a light that is on without any colour (e.g. brightness-only bulbs).
WARM_WHITE_KELVIN = 2700
# Range of the black-body approximation (Krystek 1985 is valid for 1000-15000 K).
MIN_KELVIN = 1000
MAX_KELVIN = 15000

# CIE L* constants.
_DELTA = 6 / 29
_KAPPA = 24389 / 27  # (29/3)^3

# Linear sRGB <-> CIE XYZ (D65).
_RGB_TO_XYZ = (
    (0.4124564, 0.3575761, 0.1804375),
    (0.2126729, 0.7151522, 0.0721750),
    (0.0193339, 0.1191920, 0.9503041),
)
_XYZ_TO_RGB = (
    (3.2404542, -1.5371385, -0.4985314),
    (-0.9692660, 1.8760108, 0.0415560),
    (0.0556434, -0.2040259, 1.0572252),
)

Vec3 = tuple[float, float, float]


def _mul(matrix: tuple[Vec3, Vec3, Vec3], v: Vec3) -> Vec3:
    return tuple(row[0] * v[0] + row[1] * v[1] + row[2] * v[2] for row in matrix)  # type: ignore[return-value]


def _clamp(value: float, low: float, high: float) -> float:
    return min(max(value, low), high)


# --- Brightness ---------------------------------------------------------------


def brightness_to_perceptual(pct: float) -> float:
    """HA brightness % (treated as linear light output) -> perceived lightness 0..100 (CIE L*)."""
    y = _clamp(pct, 0.0, 100.0) / 100
    if y > _DELTA**3:
        return 116 * y ** (1 / 3) - 16
    return y * _KAPPA


def perceptual_to_brightness(lightness: float) -> float:
    """Inverse of brightness_to_perceptual."""
    lightness = _clamp(lightness, 0.0, 100.0)
    if lightness > 8:
        return 100 * ((lightness + 16) / 116) ** 3
    return 100 * lightness / _KAPPA


# --- Colour temperature -------------------------------------------------------


def kelvin_to_mired(kelvin: float) -> float:
    return 1_000_000 / kelvin


def mired_to_kelvin(mired: float) -> float:
    return 1_000_000 / mired


def _planckian_uv(kelvin: float) -> tuple[float, float]:
    """CIE 1960 (u, v) of a black body (Krystek 1985 rational approximation)."""
    t = kelvin
    u = (0.860117757 + 1.54118254e-4 * t + 1.28641212e-7 * t * t) / (
        1 + 8.42420235e-4 * t + 7.08145163e-7 * t * t
    )
    v = (0.317398726 + 4.22806245e-5 * t + 4.20481691e-8 * t * t) / (
        1 - 2.89741816e-5 * t + 1.61456053e-7 * t * t
    )
    return u, v


def _linear_to_srgb(c: float) -> float:
    c = _clamp(c, 0.0, 1.0)
    return 12.92 * c if c <= 0.0031308 else 1.055 * c ** (1 / 2.4) - 0.055


def _srgb_to_linear(c: float) -> float:
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def _to_linear(rgb: tuple[int, int, int]) -> Vec3:
    return tuple(_srgb_to_linear(_clamp(c, 0, 255) / 255) for c in rgb)  # type: ignore[return-value]


def _to_srgb8(linear: Vec3) -> tuple[int, int, int]:
    return tuple(round(_linear_to_srgb(c) * 255) for c in linear)  # type: ignore[return-value]


def kelvin_to_rgb(kelvin: float) -> tuple[int, int, int]:
    """sRGB approximation of a black-body colour temperature.

    Planckian locus chromaticity (Krystek) -> linear sRGB, out-of-gamut channels
    clipped, scaled so the brightest channel is 255.
    """
    u, v = _planckian_uv(_clamp(kelvin, MIN_KELVIN, MAX_KELVIN))
    d = 2 * u - 8 * v + 4
    x, y = 3 * u / d, 2 * v / d
    linear = _mul(_XYZ_TO_RGB, (x / y, 1.0, (1 - x - y) / y))
    linear = tuple(max(c, 0.0) for c in linear)  # type: ignore[assignment]
    peak = max(linear)
    return _to_srgb8(tuple(c / peak for c in linear))  # type: ignore[arg-type]


def rgb_to_kelvin(rgb: tuple[int, int, int]) -> float:
    """Nearest colour temperature for an sRGB colour (used for capability downgrade).

    The black-body temperature whose chromaticity is closest in CIE 1960 (u, v), searched
    in mired over MIN_KELVIN..MAX_KELVIN. Black has no chromaticity -> WARM_WHITE_KELVIN.
    """
    big_x, big_y, big_z = _mul(_RGB_TO_XYZ, _to_linear(rgb))
    denominator = big_x + 15 * big_y + 3 * big_z
    if denominator <= 1e-9:
        return float(WARM_WHITE_KELVIN)
    u, v = 4 * big_x / denominator, 6 * big_y / denominator

    def distance(mired: float) -> float:
        pu, pv = _planckian_uv(mired_to_kelvin(mired))
        return (pu - u) ** 2 + (pv - v) ** 2

    low_mired, high_mired = kelvin_to_mired(MAX_KELVIN), kelvin_to_mired(MIN_KELVIN)
    step = 5.0
    samples = [low_mired + i * step for i in range(int((high_mired - low_mired) / step) + 1)] + [high_mired]
    best = min(samples, key=distance)
    # Golden-section refinement around the best sample.
    a, b = max(low_mired, best - step), min(high_mired, best + step)
    ratio = (math.sqrt(5) - 1) / 2
    for _ in range(40):
        c, d = b - ratio * (b - a), a + ratio * (b - a)
        if distance(c) < distance(d):
            b = d
        else:
            a = c
    return mired_to_kelvin((a + b) / 2)


# --- OKLab --------------------------------------------------------------------


def rgb_to_oklab(rgb: tuple[int, int, int]) -> tuple[float, float, float]:
    """sRGB (0-255) -> OKLab (Björn Ottosson, 2020)."""
    r, g, b = _to_linear(rgb)
    lms = (
        0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b,
        0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b,
        0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b,
    )
    l_, m_, s_ = (math.copysign(abs(c) ** (1 / 3), c) for c in lms)
    return (
        0.2104542553 * l_ + 0.7936177850 * m_ - 0.0040720468 * s_,
        1.9779984951 * l_ - 2.4285922050 * m_ + 0.4505937099 * s_,
        0.0259040371 * l_ + 0.7827717662 * m_ - 0.8086757660 * s_,
    )


def oklab_to_rgb(lab: tuple[float, float, float]) -> tuple[int, int, int]:
    """OKLab -> sRGB (0-255), clipping out-of-gamut channels."""
    big_l, a, b = lab
    l_ = big_l + 0.3963377774 * a + 0.2158037573 * b
    m_ = big_l - 0.1055613458 * a - 0.0638541728 * b
    s_ = big_l - 0.0894841775 * a - 1.2914855480 * b
    lc, mc, sc = l_**3, m_**3, s_**3
    return _to_srgb8(
        (
            4.0767416621 * lc - 3.3077115913 * mc + 0.2309699292 * sc,
            -1.2684380046 * lc + 2.6097574011 * mc - 0.3413193965 * sc,
            -0.0041960863 * lc - 0.7034186147 * mc + 1.7076147010 * sc,
        )
    )


# --- Display ------------------------------------------------------------------


def setting_rgb(setting: LightSetting) -> tuple[int, int, int]:
    """Full-brightness sRGB colour of a Light Setting; warm white when it has no colour."""
    if setting.rgb_color is not None:
        return setting.rgb_color
    return kelvin_to_rgb(setting.color_temp_kelvin or WARM_WHITE_KELVIN)


def display_rgb(setting: LightSetting) -> tuple[int, int, int]:
    """On-screen sRGB swatch of a resolved Light Setting (colour scaled by brightness;
    black when off). Used for the editor's colour strips.

    Brightness scales the colour in linear light, so after sRGB encoding the swatch's
    perceived lightness tracks the light's (20 % looks about half as light, not a fifth).
    """
    brightness = 100.0 if setting.brightness is None else setting.brightness
    if setting.on is False or brightness <= 0:
        return (0, 0, 0)
    factor = _clamp(brightness, 0.0, 100.0) / 100
    return _to_srgb8(tuple(c * factor for c in _to_linear(setting_rgb(setting))))  # type: ignore[arg-type]
