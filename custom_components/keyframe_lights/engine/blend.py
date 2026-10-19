"""Blending between two resolved Light Settings."""

from __future__ import annotations

from .model import Capabilities, LightSetting


def blend_settings(a: LightSetting, b: LightSetting, t: float, capabilities: Capabilities) -> LightSetting:
    """Setting at eased progress t from a (t=0) to b (t=1).

    - Off counts as brightness 0; brightness blends in perceptual space; result is
      off only when its brightness reaches 0.
    - A side that is off or has no colour borrows the other side's colour.
    - CT -> CT blends in mired; any pair involving rgb blends in OKLab (CT converted
      via color.kelvin_to_rgb), result expressed as rgb_color.
    """
    raise NotImplementedError
