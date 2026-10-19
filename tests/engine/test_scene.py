import pytest
from engine import color
from engine.model import Capabilities, LightSetting, Scene
from engine.scene import capture_light_setting, resolve_light_setting, scene_capability_issues

FULL = Capabilities(brightness=True, color_temp=True, color=True, min_kelvin=2000, max_kelvin=6500)
CT_ONLY = Capabilities(brightness=True, color_temp=True, min_kelvin=2200, max_kelvin=4000)
COLOR_ONLY = Capabilities(brightness=True, color=True)
DIMMABLE = Capabilities(brightness=True)
ON_OFF = Capabilities(brightness=False)


def _scene(default=None, **lights):
    return Scene(
        id="evening", name="Evening", default=default, lights={f"light.{k}": v for k, v in lights.items()}
    )


def test_light_in_neither_scene_nor_default_is_on_at_100():
    assert resolve_light_setting(_scene(), "light.a", FULL) == LightSetting(on=True, brightness=100.0)


def test_default_applies_to_lights_without_own_setting():
    scene = _scene(default=LightSetting(on=True, brightness=40, color_temp_kelvin=2700))
    assert resolve_light_setting(scene, "light.a", FULL) == LightSetting(
        on=True, brightness=40, color_temp_kelvin=2700
    )


def test_per_field_merge_light_wins():
    scene = _scene(
        default=LightSetting(on=True, brightness=40, color_temp_kelvin=2700),
        a=LightSetting(brightness=80),
    )
    assert resolve_light_setting(scene, "light.a", FULL) == LightSetting(
        on=True, brightness=80, color_temp_kelvin=2700
    )


def test_colour_fields_travel_together():
    scene = _scene(
        default=LightSetting(on=True, brightness=40, color_temp_kelvin=2700),
        a=LightSetting(rgb_color=(255, 0, 0)),
    )
    resolved = resolve_light_setting(scene, "light.a", FULL)
    assert resolved.rgb_color == (255, 0, 0)
    assert resolved.color_temp_kelvin is None
    assert resolved.brightness == 40


def test_on_defaults_to_true_and_brightness_to_100():
    scene = _scene(a=LightSetting(color_temp_kelvin=3000))
    assert resolve_light_setting(scene, "light.a", FULL) == LightSetting(
        on=True, brightness=100.0, color_temp_kelvin=3000
    )


def test_off_light_has_brightness_zero():
    scene = _scene(default=LightSetting(on=True, brightness=60), a=LightSetting(on=False))
    resolved = resolve_light_setting(scene, "light.a", FULL)
    assert resolved.on is False
    assert resolved.brightness == 0


def test_brightness_zero_counts_as_off():
    resolved = resolve_light_setting(_scene(a=LightSetting(on=True, brightness=0)), "light.a", FULL)
    assert resolved.on is False


def test_colour_downgraded_to_nearest_ct_without_colour_support():
    scene = _scene(a=LightSetting(on=True, brightness=50, rgb_color=color.kelvin_to_rgb(3000)))
    resolved = resolve_light_setting(scene, "light.a", CT_ONLY)
    assert resolved.rgb_color is None
    assert resolved.color_temp_kelvin == pytest.approx(3000, rel=0.02)


def test_downgraded_ct_is_clamped():
    scene = _scene(a=LightSetting(on=True, brightness=50, rgb_color=(0, 0, 255)))
    assert resolve_light_setting(scene, "light.a", CT_ONLY).color_temp_kelvin == 4000


def test_ct_clamped_to_light_range():
    assert resolve_light_setting(_scene(a=LightSetting(color_temp_kelvin=1800)), "light.a", CT_ONLY) == (
        LightSetting(on=True, brightness=100.0, color_temp_kelvin=2200)
    )
    assert resolve_light_setting(_scene(a=LightSetting(color_temp_kelvin=6000)), "light.a", CT_ONLY) == (
        LightSetting(on=True, brightness=100.0, color_temp_kelvin=4000)
    )


def test_ct_becomes_rgb_on_colour_only_light():
    resolved = resolve_light_setting(_scene(a=LightSetting(color_temp_kelvin=2700)), "light.a", COLOR_ONLY)
    assert resolved.color_temp_kelvin is None
    assert resolved.rgb_color == color.kelvin_to_rgb(2700)


def test_brightness_only_light_gets_no_colour():
    scene = _scene(default=LightSetting(brightness=30, rgb_color=(255, 0, 0)))
    assert resolve_light_setting(scene, "light.a", DIMMABLE) == LightSetting(on=True, brightness=30)


def test_on_off_light_is_100_without_colour():
    scene = _scene(default=LightSetting(brightness=30, color_temp_kelvin=2700))
    assert resolve_light_setting(scene, "light.a", ON_OFF) == LightSetting(on=True, brightness=100.0)
    off = resolve_light_setting(_scene(a=LightSetting(on=False)), "light.a", ON_OFF)
    assert off.on is False


def test_capability_issues():
    scene = _scene(
        default=LightSetting(brightness=30, color_temp_kelvin=1800),
        rgb=LightSetting(rgb_color=(255, 0, 0)),
        off=LightSetting(on=False, rgb_color=(255, 0, 0)),
    )
    caps = {
        "light.full": FULL,  # 1800 K below 2000 K
        "light.ct": CT_ONLY,  # 1800 K below 2200 K
        "light.rgb": CT_ONLY,  # rgb on a CT-only light
        "light.colour": COLOR_ONLY,  # CT on colour-only: emulated, no warning
        "light.dim": DIMMABLE,  # colour from the Scene Default: expected, not reported
        "light.switch": ON_OFF,  # brightness ignored (Scene Default colour not reported)
        "light.off": DIMMABLE,  # off: nothing to report
    }
    issues = scene_capability_issues(scene, caps)
    assert all(i.code == "unsupported_setting" and i.severity == "warning" for i in issues)
    assert all(i.scene_id == "evening" for i in issues)
    by_light = {}
    for issue in issues:
        by_light.setdefault(issue.entity_id, []).append(issue.message)
    assert set(by_light) == {"light.full", "light.ct", "light.rgb", "light.switch"}
    assert len(by_light["light.switch"]) == 1
    assert "2000 K" in by_light["light.full"][0]
    assert "nearest 2200 K" in by_light["light.rgb"][0]  # red -> ~1000 K, clamped to the light's minimum


def test_own_colour_on_lights_without_colour_is_reported():
    """Regression: a Scene Default colour used to raise a warning for every dimmer and
    switch in every Scene; only a colour set on the light itself is worth reporting."""
    scene = _scene(
        default=LightSetting(brightness=100, color_temp_kelvin=2700),
        dim=LightSetting(color_temp_kelvin=3000),
        switch=LightSetting(rgb_color=(255, 0, 0)),
    )
    caps = {"light.dim": DIMMABLE, "light.switch": ON_OFF, "light.other": DIMMABLE}
    issues = scene_capability_issues(scene, caps)
    assert sorted((i.entity_id, i.message.split("; ")[1]) for i in issues) == [
        ("light.dim", "colour ignored"),
        ("light.switch", "colour ignored"),
    ]


def test_no_issues_when_everything_fits():
    scene = _scene(default=LightSetting(brightness=30, color_temp_kelvin=2700))
    assert scene_capability_issues(scene, {"light.a": FULL, "light.b": CT_ONLY}) == []


def test_capture_off():
    assert capture_light_setting("off", {"brightness": None}) == LightSetting(on=False)
    assert capture_light_setting("unavailable", {}) == LightSetting(on=False)


def test_capture_color_temp():
    attrs = {
        "brightness": 128,
        "color_mode": "color_temp",
        "color_temp_kelvin": 2702,
        "rgb_color": (255, 170, 80),
    }
    assert capture_light_setting("on", attrs) == LightSetting(
        on=True, brightness=50.2, color_temp_kelvin=2702
    )


def test_capture_colour_modes():
    for mode in ("hs", "xy", "rgb", "rgbw", "rgbww"):
        attrs = {"brightness": 255, "color_mode": mode, "color_temp_kelvin": None, "rgb_color": [255, 10, 0]}
        assert capture_light_setting("on", attrs) == LightSetting(
            on=True, brightness=100.0, rgb_color=(255, 10, 0)
        )


def test_capture_brightness_and_onoff_modes():
    assert capture_light_setting("on", {"brightness": 51, "color_mode": "brightness"}) == LightSetting(
        on=True, brightness=20.0
    )
    assert capture_light_setting("on", {"color_mode": "onoff"}) == LightSetting(on=True, brightness=100.0)


def test_capture_without_color_mode():
    assert capture_light_setting("on", {"brightness": 255, "color_temp_kelvin": 3000}) == LightSetting(
        on=True, brightness=100.0, color_temp_kelvin=3000
    )
    assert capture_light_setting("on", {"brightness": 255, "color_temp": 400}) == LightSetting(
        on=True, brightness=100.0, color_temp_kelvin=2500
    )
    assert capture_light_setting("on", {"brightness": 255, "rgb_color": (1, 2, 3)}) == LightSetting(
        on=True, brightness=100.0, rgb_color=(1, 2, 3)
    )


def test_capture_round_trips_through_resolve():
    captured = capture_light_setting(
        "on", {"brightness": 204, "color_mode": "color_temp", "color_temp_kelvin": 2700}
    )
    scene = Scene(id="s", name="S", lights={"light.a": captured})
    assert resolve_light_setting(scene, "light.a", FULL) == LightSetting(
        on=True, brightness=80.0, color_temp_kelvin=2700
    )
