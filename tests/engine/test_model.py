from datetime import time

from engine.model import (
    ClampWindow,
    Config,
    Keyframe,
    KeyframeKind,
    LightGroup,
    LightSetting,
    Scene,
    SunEventKind,
    SunSpec,
    Timeline,
    Transition,
    TransitionKind,
)


def test_config_round_trips_through_dict():
    group = LightGroup(
        id="living",
        name="Living room",
        lights=("light.a", "light.b"),
        scenes={
            "night": Scene(
                id="night",
                name="Night",
                default=LightSetting(on=True, brightness=20, color_temp_kelvin=2200),
                lights={"light.b": LightSetting(on=False)},
            )
        },
        timelines={
            "weekday": Timeline(
                id="weekday",
                name="Weekday",
                weekdays=frozenset({0, 1, 2, 3, 4}),
                keyframes=(
                    Keyframe(id="k1", scene_id="night", kind=KeyframeKind.CLOCK, clock_time=time(22, 0)),
                    Keyframe(
                        id="k2",
                        scene_id="night",
                        kind=KeyframeKind.SOLAR,
                        sun=SunSpec(
                            event=SunEventKind.SUNRISE,
                            compression=50,
                            clamp=ClampWindow(earliest=time(6, 30)),
                        ),
                        transition=Transition(kind=TransitionKind.FADE, fade_minutes=5),
                        auto_on=True,
                    ),
                ),
            )
        },
        dimmer_responses={"light.a": ((0.0, 1.0), (1.0, 0.0))},
    )
    config = Config(groups={"living": group})
    assert Config.from_dict(config.to_dict()) == config
