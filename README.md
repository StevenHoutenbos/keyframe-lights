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

## What it can do

- [New Light Group](#new-light-group): start with a complete day
- [Scenes](#scenes): how each light looks
- [Keyframes](#keyframes): when it changes, by the clock or the sun
- [Days](#days): different Timelines for weekdays and weekends
- [Whole house](#whole-house): every room at once
- [Try it on the real lights](#try-it-on-the-real-lights)
- [Save and undo](#save-and-undo)
- [Dimming and Boost](#dimming-and-boost)
- [Changes from elsewhere](#changes-from-elsewhere): what happens when something else changes a light
- [On a phone](#on-a-phone)
- [Everyday control](#everyday-control): the entities you get
- [Dashboard card](#dashboard-card)
- [Scene Override](#scene-override): show a Scene for a while from an automation

The words below are the ones the panel uses.

### New Light Group

![Choosing a room, its lights and how the day should feel](https://raw.githubusercontent.com/StevenHoutenbos/keyframe-lights/main/docs/images/new-light-group.png)

A **Light Group** is a set of lights that run together, typically one room. Pick a room, untick the
lights you don't want and choose how the day should feel. That gives you a complete **Timeline** to
adjust. **Play day on these lights** shows it on the real lights first.

Rooms come from your Home Assistant areas. A light belongs to at most one Light Group.

### Scenes

![The lights of a room at the selected keyframe, with the colours of one light open](https://raw.githubusercontent.com/StevenHoutenbos/keyframe-lights/main/docs/images/scene.png)

A **Scene** is how the lights look at a keyframe. Select a keyframe at the top, then:

- **Brightness:** drag a light's bar, or its point on the Timeline. **All lights** changes them
  together.
- **Colour:** tap the dot in front of a light for its colour temperature or colour. You only get
  what that light supports.
- **Name:** click it to rename the Scene.
- **The arrow next to the name:** use another Scene, or copy what the lights show now.

Several keyframes can use the same Scene, and a change then applies to all of them. **Make this one
separate** gives the selected keyframe its own copy.

The room's settings (the cog) list all its Scenes. You can rename them there, and delete the ones no
keyframe uses.

![The Scenes of a room in its settings](https://raw.githubusercontent.com/StevenHoutenbos/keyframe-lights/main/docs/images/scenes.png)

### Keyframes

![A keyframe that follows sunset, with its time through the year](https://raw.githubusercontent.com/StevenHoutenbos/keyframe-lights/main/docs/images/solar-keyframe.png)

A **keyframe** is a moment in the day at which the lights reach a Scene. Drag it to move it. **Add
keyframe** adds one, and so does clicking an empty spot between the keyframes. With the keyboard, the left and right arrows move the
selected keyframe by 5 minutes.

**Follows** sets what decides its time:

- A **Clock Keyframe** sits at a fixed time of day.
- A **Solar Keyframe** follows a **Sun Event** (dawn, sunrise, solar noon, sunset, dusk or a chosen
  sun elevation), with an optional offset. The chart shows its time for the whole year.
- **Compression** (0–100 %) scales how much a Solar Keyframe moves through the year: 100 % follows
  the sun, 0 % is the same time all year.
- **Never before** and **Never after** (its **Clamp Window**, under More) keep it within fixed times.

**Transition** sets how the lights get there: a **Blend** changes gradually all the way from the
previous keyframe, a **Fade** holds the previous look and changes in the last minutes.

Under **More** you also find:

- **Easing Curve:** how the change speeds up and slows down.
- **Auto On:** switches the group on when this keyframe arrives, even if it was off. Without it the
  Timeline only adjusts a group that is already on.
- **Reset Dimmer:** returns the Dimmer Level to neutral when this keyframe arrives.

The times a keyframe can have through the year (its **Yearly Span**) must not overlap those of its
neighbours. The room says so when they do, and **Keep them apart** fixes it.

### Days

![A Workday Timeline from Monday to Friday and a Weekend Timeline](https://raw.githubusercontent.com/StevenHoutenbos/keyframe-lights/main/docs/images/days.png)

Give a room several Timelines, for example for workdays and the weekend. Tap a day to give it to a
Timeline; every day of the week is covered by exactly one. **Active Timeline** can also keep one
Timeline running whatever the day.

Use **Today** and its arrows to see how any other day of the year looks.

### Whole house

![Every room on one day, with the sunset keyframe selected in four rooms](https://raw.githubusercontent.com/StevenHoutenbos/keyframe-lights/main/docs/images/whole-house.png)

See every room on one day. Select a keyframe, then pick the other rooms that have the same one under
**Change together**. You can move them, make them dimmer, brighter, warmer or cooler, and change
their Transition, all at once. Rooms keep their own Timelines.

Click a room's name to open it, or double-click a keyframe to edit it there.

### Try it on the real lights

![Playing a day on the lights of a room](https://raw.githubusercontent.com/StevenHoutenbos/keyframe-lights/main/docs/images/play-day.png)

- **Play day** runs the whole day on the room's real lights in a minute.
- **Show on lights** (the bulb next to the Scene's name) shows the selected Scene on the real lights
  while you edit it.

Both work before you save. The lights go back to the Timeline when you stop.

### Save and undo

![Undo, Discard and Save in the header](https://raw.githubusercontent.com/StevenHoutenbos/keyframe-lights/main/docs/images/save.png)

Your Timelines don't change until you press **Save**. **Undo** (or Ctrl/Cmd+Z) takes back one step at
a time and **Discard** drops everything since the last save. Unsaved changes are still there when you
leave the panel and come back, until you reload the page.

### Dimming and Boost

![Trying the dimmer on the lights of a room](https://raw.githubusercontent.com/StevenHoutenbos/keyframe-lights/main/docs/images/dimming.png)

Dimming a room's Group Light keeps the Timeline running: the **Dimmer Level** is relative to the
Scene's own brightness. In the room's settings you choose how each light follows:

- Drag a light's line to make it go out before the others, and use **Try the dimmer** to see the
  result.
- **Boost** is dimming up past the Scene's brightness, toward full. Choose whether the lights keep
  their colour or turn neutral white.

### Changes from elsewhere

![What to do when a light is changed elsewhere](https://raw.githubusercontent.com/StevenHoutenbos/keyframe-lights/main/docs/images/hold-policy.png)

A **Manual Change** is a light changed by something other than Keyframe Lights: another app, an
automation or its own switch. The **Hold Policy** in the room's settings decides what happens next:

- **Leave that light alone** (Hold Light) puts only that light on **Manual Hold**.
- **Leave the whole group alone** (Hold Group) puts the whole group on Manual Hold.
- **Change it back** (Enforce) puts the light back on the Timeline.

The room shows what caused a Manual Hold, and **Release** ends it.

![A Manual Hold caused by an automation, with a Release button](https://raw.githubusercontent.com/StevenHoutenbos/keyframe-lights/main/docs/images/manual-hold.png)

A Manual Hold also ends at the next Dimmer Reset or any adjustment of the Group Light. A light that
goes unavailable (e.g. switched off at the wall) is not a Manual Change; it rejoins the Timeline when
it returns.

**Then go back to the Timeline** can end a Manual Hold by itself, after 30 minutes to 8 hours. Each
further change to the held light (or, under Hold Group, to any member) restarts the clock, as it is
still being adjusted. The lights then crossfade back over 4 s. A Scene Override pauses the clock, and
holds that come back after it get a fresh one. The Group Light's `manual_hold_until` attribute shows
when the group is back on its own.

**Recent Manual Changes** in the settings lists what changed a light, and what did it.

![The last Manual Changes of a room](https://raw.githubusercontent.com/StevenHoutenbos/keyframe-lights/main/docs/images/manual-changes.png)

### On a phone

<p>
  <img src="https://raw.githubusercontent.com/StevenHoutenbos/keyframe-lights/main/docs/images/phone-room.png" width="300" alt="A room on a phone">
  <img src="https://raw.githubusercontent.com/StevenHoutenbos/keyframe-lights/main/docs/images/phone-house.png" width="300" alt="Whole house on a phone">
</p>

Everything works on a phone too. To move a keyframe, hold it for a moment and then drag. A tap only
selects it and a swipe scrolls, so nothing moves by accident.

### Everyday control

Each Light Group adds these to Home Assistant, for wall switches, voice assistants, dashboards and
automations:

- **Group Light** (`light.<group>`): switching it off switches the group off; switching it on again
  follows the Timeline. Dimming it sets the Dimmer Level.
- **Timeline Pause** (`switch.<group>_timeline`): turn it off to stop the Timeline driving the group,
  e.g. while nobody is home.
- **Timeline selection** (`select.<group>_timeline_selection`): keep one Timeline running, or go back
  to Automatic.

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
