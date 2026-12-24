# Keyframe Lights

A Home Assistant integration that drives your lights through the day with a keyframe Timeline per
room: fixed-time keyframes, sun-following keyframes with adjustable seasonal Compression, smooth
perceptual Blends and Fades, and a dimmer that works alongside it.

Everything is set up in a **Keyframe Lights** sidebar panel. Each Light Group also gets a normal
light entity (its Group Light), so wall switches, voice assistants and automations keep working.

![A room in the panel: keyframes over 24 hours and the brightness and colour of each light](https://raw.githubusercontent.com/StevenHoutenbos/keyframe-lights/main/docs/images/timeline-editor.png)

## Install

Requires Home Assistant 2025.10 or newer (tested with 2026.2 and 2026.10).

### HACS (custom repository)

1. In HACS, open the ⋮ menu ▸ **Custom repositories**.
2. Add `https://github.com/StevenHoutenbos/keyframe-lights` with type **Integration**.
3. Find **Keyframe Lights** in HACS, **Download** it, and restart Home Assistant.
4. **Settings ▸ Devices & services ▸ Add integration ▸ Keyframe Lights**.

### Manual

1. Copy `custom_components/keyframe_lights/` from this repository (or from a release) into the
   `custom_components/` folder of your Home Assistant configuration directory.
2. Restart Home Assistant.
3. **Settings ▸ Devices & services ▸ Add integration ▸ Keyframe Lights**.

The integration adds the **Keyframe Lights** panel to the sidebar (administrators only). Its
configuration lives in Home Assistant's storage, so it is included in backups.

## Use

The words below are the ones the panel uses.

1. **New Light Group**: pick a room, untick lights you don't want, and choose how the day should
   feel. That gives you a complete Timeline to adjust. A light belongs to at most one Light Group.
2. **Open the room** to edit it. The bars across the top are its **keyframes**; select one and drag
   its lights to the brightness you want, or tap a light's dot for its colour. That look is the
   keyframe's **Scene**. Several keyframes can use the same Scene, and **Show on lights** (the bulb)
   shows it on the real lights while you work. The menu next to the Scene's name uses another Scene
   or copies what the lights show now.
3. **Drag a keyframe** to move it, or choose what it follows:
   - A **Clock Keyframe** sits at a fixed time of day.
   - A **Solar Keyframe** follows a **Sun Event** (dawn, sunrise, solar noon, sunset, dusk or a
     chosen sun elevation) with an optional offset. **Compression** (0–100 %) scales how much its
     time moves through the year (100 % follows the sun, 0 % is a fixed time); the chart shows the
     result for the whole year. An optional **Clamp Window** bounds it.
   - Each keyframe's **Transition** is a **Blend** (moves across the whole gap from the previous
     keyframe) or a **Fade** (holds, then changes over a few minutes ending at the keyframe), with
     an **Easing Curve** under More.
   - The times a keyframe can have through the year (its **Yearly Span**) must not overlap those of
     its neighbours. The room says so when they do, and **Keep them apart** fixes it.
4. **Days**: give a room several Timelines (e.g. weekdays and weekend). Every day of the week is
   covered by exactly one.
5. **Whole house** shows every room on one day. Select a keyframe there to move or dim it together
   with the same keyframe in other rooms.
6. **Save**. Nothing changes before that, and Undo takes back one step at a time. **Play day** runs
   the day on the room's real lights in a minute.

### Everyday control

- **Group Light** (`light.<group>`): switching it off switches the group off; switching it on
  again follows the Timeline. Dimming sets the **Dimmer Level** relative to the Scene's own
  brightness. Above that is **Boost**, toward full brightness.
- **Auto On** (per keyframe): switches the group on when that keyframe arrives, even if it was
  off. Without it the Timeline only adjusts a group that is already on.
- **Reset Dimmer** (per keyframe): returns the Dimmer Level to neutral when that keyframe arrives.
- **Timeline Pause** (`switch.<group>_timeline`): turn it off to stop the Timeline driving the
  group, e.g. while nobody is home.
- **Hold Policy** (per group) decides what happens after a **Manual Change**, a light changed by
  something other than Keyframe Lights: **Enforce** puts it back on the Timeline, **Hold Light**
  puts only that light on **Manual Hold**, **Hold Group** puts the whole group on Manual Hold.
  Manual Hold ends at the next Dimmer Reset or any adjustment of the Group Light. A light that goes
  unavailable (e.g. switched off at the wall) is not a Manual Change; it rejoins the Timeline when
  it returns.
- **Then go back to the Timeline** (per group, next to the Hold Policy; never by itself by default,
  or after 30 minutes to 8 hours): a Manual Hold also ends by itself that long after it started. Each
  further change to the held light (or, under Hold Group, to any member) restarts the clock, as
  it is still being adjusted. The lights then crossfade back to the Timeline over 4 s. Not used
  under Enforce. A Scene Override pauses the clock, and holds that come back after it get a fresh
  one. The Group Light's `manual_hold_until` attribute shows when the group is back on its own.

### Dashboard card

![Two dashboard cards: one running a Scene Override, one on Manual Hold](https://raw.githubusercontent.com/StevenHoutenbos/keyframe-lights/main/docs/images/dashboard-card.png)

Add **Keyframe Lights** from the card picker, or in YAML:

```yaml
type: custom:keyframe-lights-card
entity: light.living_room   # the Group Light
# name: Lounge              # optional
# timeline_entity: select.living_room_timeline_selection   # optional, found automatically
```

It shows the group's brightness (drag to dim or boost) and what the Timeline is doing next, and has
a **Timeline** picker. While the group is on Manual Hold or its Dimmer Level is off neutral, a
**Reset** button appears; it ends the hold and resets the dimmer so the Timeline takes over again.
A hold that releases by itself shows `Held by <source> · back in 12 min`.
While a Scene Override runs, the status line shows its Scene and the time left (`72% · Bright · 12 min
left`), and the button reads **End** instead: it ends the override and restores the group as it was.
The card only shows an override; starting one stays with automations. The same is available to
automations as `keyframe_lights.reset` on the Group Light. The card is
loaded by the integration itself; no dashboard resource is needed (reload the browser once after
updating).

If the home location changes so that a Timeline's Yearly Spans overlap, a Repairs issue asks you to
fix it. Until then the affected Solar Keyframes are pinned next to their neighbours so the order is
kept.

### Scene Override

A **Scene Override** shows one of a group's Scenes for a while, then puts things back as they were:
lights that follow the Timeline rejoin it, held lights get their saved state and Manual Hold back,
and a group that was off goes off again. Call `keyframe_lights.apply_scene` on the Group Light with
`scene` (name or id), and optionally `duration` (default 15 minutes, from 1 minute to 24 hours),
`transition` (into the Scene) and `return_transition` (back). Calling it again while one runs
replaces the Scene and restarts the timer. `keyframe_lights.reset` ends it with restore, and the
Group Light's `scene_override` attribute shows the running Scene (or null) with `scene_override_until`
as its end time. Switching or dimming the Group Light, selecting a Timeline or a Manual Change ends a
Scene Override without restoring anything.

A button that toggles a bedroom to Bright for 15 minutes, using the Group Light's `scene_override`
attribute:

```yaml
automation:
  - alias: Bedroom bright for 15 minutes
    triggers:
      - trigger: state
        entity_id: input_button.bedroom_bright   # any button or event entity
    actions:
      - choose:
          - conditions:
              - condition: template
                value_template: "{{ state_attr('light.bedroom', 'scene_override') is not none }}"
            sequence:
              - action: keyframe_lights.reset
                target:
                  entity_id: light.bedroom
        default:
          - action: keyframe_lights.apply_scene
            target:
              entity_id: light.bedroom
            data:
              scene: Bright
              duration: 900
```

## Development

- Vocabulary: [CONTEXT.md](CONTEXT.md). Plan, architecture and WebSocket contract:
  [docs/plan.md](docs/plan.md). Decisions: [docs/adr/](docs/adr/).
- Tests: `uv run --python 3.13 --with-requirements requirements_engine_test.txt pytest tests/engine`
  and `uv run --python 3.13 --with-requirements requirements_test.txt pytest tests/integration`.
- Panel and card: `cd frontend && npm ci && npm run build` (both built bundles are committed).
  `npm run dev` serves the panel mock at `/dev/` and the card mock at `/dev/card.html`.
- A throwaway local Home Assistant with simulated lights for end-to-end testing:
  [docs/dev-setup.md](docs/dev-setup.md).

## License

Copyright (C) 2026 Steven Houtenbos

Keyframe Lights is free software: you can redistribute it and/or modify it under the terms of the
GNU General Public License version 3, as published by the Free Software Foundation. It is
distributed without any warranty. See [LICENSE](LICENSE) for the full text.

The panel and card bundles include third-party software; see
[THIRD_PARTY_NOTICES.txt](custom_components/keyframe_lights/frontend/THIRD_PARTY_NOTICES.txt).
