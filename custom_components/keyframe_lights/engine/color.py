"""Colour and brightness maths: perceptual brightness, mired, OKLab, conversions."""

from __future__ import annotations

from .model import LightSetting


def brightness_to_perceptual(pct: float) -> float:
    """HA brightness % (treated as linear light output) -> perceived lightness 0..100 (CIE L*)."""
    raise NotImplementedError


def perceptual_to_brightness(lightness: float) -> float:
    """Inverse of brightness_to_perceptual."""
    raise NotImplementedError


def kelvin_to_mired(kelvin: float) -> float:
    raise NotImplementedError


def mired_to_kelvin(mired: float) -> float:
    raise NotImplementedError


def kelvin_to_rgb(kelvin: float) -> tuple[int, int, int]:
    """sRGB approximation of a black-body colour temperature."""
    raise NotImplementedError


def rgb_to_kelvin(rgb: tuple[int, int, int]) -> float:
    """Nearest colour temperature for an sRGB colour (used for capability downgrade)."""
    raise NotImplementedError


def rgb_to_oklab(rgb: tuple[int, int, int]) -> tuple[float, float, float]:
    raise NotImplementedError


def oklab_to_rgb(lab: tuple[float, float, float]) -> tuple[int, int, int]:
    raise NotImplementedError


def display_rgb(setting: LightSetting) -> tuple[int, int, int]:
    """On-screen sRGB swatch of a resolved Light Setting (colour scaled by brightness;
    black when off). Used for the editor's colour strips."""
    raise NotImplementedError
