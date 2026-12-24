# Keyframe Lights panel

The sidebar panel of the Keyframe Lights integration: Lit 3 + TypeScript, bundled by Vite into a single ES module at
`custom_components/keyframe_lights/frontend/keyframe-lights-panel.js`. The Lovelace card (`src/card/`) is a second, much smaller bundle,
`keyframe-lights-card.js`. Both built files are committed, because HACS ships them as is.

Words in the UI follow [`CONTEXT.md`](../CONTEXT.md). The WebSocket contract is in [`docs/plan.md`](../docs/plan.md).

## Commands

```sh
cd frontend
npm install
npm run dev        # panel mock backend at http://localhost:5173/dev/, card mock at /dev/card.html
npm run typecheck  # tsc --noEmit
npm test           # unit tests (vitest) for the framework-free logic, e.g. src/bulk-edit.ts
npm run build      # writes keyframe-lights-panel.js and keyframe-lights-card.js into ../custom_components/keyframe_lights/frontend/
```

Run `npm run build` and commit the bundle whenever you change `src/`.

## Developing without Home Assistant

`npm run dev` serves `dev/index.html`. That page mounts `<keyframe-lights-panel>` with a fake `hass` object (`dev/mock-hass.ts`) that handles every `keyframe_lights/*` command against in-memory sample data:

- Five Light Groups modelled on a real house (Bedroom, Bathroom, Dining room, Living room, Toilet), each with an "Every day" Timeline: 06:30, 07:30, solar noon (Compression 100 %), sunset + 30 min (Compression 60 %, an "Evening" Scene with different brightness and kelvin per room) and 23:30.
- Bathroom and Dining room use one "wind down" Scene at both 06:30 and 23:30 (a shared Scene); the Dining room's has per-light Light Settings on 4 of its 5 lights. The Bedroom's "Night" uses an RGB colour.
- Lights with different capabilities: white only (some Hue-style 2202–6535 K, some narrower), colour, colour + white, and brightness only. One light is unavailable and two are not in a group.

`dev/mock-engine.ts` is a rough stand-in for the Python engine and is not a reference. It approximates Sun Events, Compression, the Clamp Window, Yearly Spans and Pinning. Its Blend/Fade is linear and uses the Easing Curve. Its validation is simplified.

The mock never connects to a real Home Assistant. It accepts the Preview commands (`preview/play`, `preview/scene`, `preview/stop`): Play day gets fake ticks, and the console logs what the lights would show.

URL options:

- `?theme=dark` or `?theme=light`: pick the starting theme. The mock button in the corner switches it.
- `?latency=500`: add latency to each fake command.
- `?log`: log every command to the console.

In the console, `mock.emitStatus()` pushes a status event and `mock.config` shows the saved config.

The card mock (`/dev/card.html`) has seven Light Groups and a "not found" card. Scene Overrides are on Living room (12 min), Kitchen (a very long Scene name), Bedroom (2.5 min at load: counts down, then ends on its own), Attic (unavailable, so its override is not shown) and Study (its `scene_override_until` has already passed, so it shows Boosted with Reset).

Below 870 px the page sets `narrow`, as Home Assistant does. The toolbar then shows the menu button, which fires `hass-toggle-menu`.

## Layout

```
src/
  keyframe-lights-panel.ts   root element: header, room tabs, notices, messages
  store.ts                   all state: saved and edited Config, undo, selection, status, Save, Show on lights, Play day
  store-element.ts           base element that re-renders on store changes
  api.ts                     WebSocket command wrappers
  types.ts                   wire types mirroring engine/model.py to_dict shapes
  engine.ts, color.ts        port of the Python engine for instant drawing (docs/adr/0003)
  defaults.ts, util.ts, styles.ts, icons.ts
  components/
    kl-house-view.ts         Whole house: every group's Timeline, changing keyframes of several rooms together
    kl-room-editor.ts        one Light Group: keyframes, light rows, the selected keyframe
    kl-settings-page.ts      settings of a Light Group
    kl-setup-page.ts         New Light Group
    kl-timelines.ts          Timelines and their weekdays
    kl-year-chart.ts         a Solar Keyframe's time through the year
    controls.ts              light bar, colour tray, Anchor fields, day picker, dragging
dev/                         mock backend + sample data (not bundled)
test/                        vitest unit tests (not bundled)
```

## How the panel behaves

- The panel uses no `ha-*` elements, because a `panel_custom` can't rely on them being loaded. All styling comes from Home Assistant theme variables (`--primary-color`, `--card-background-color`, `--primary-text-color`, `--divider-color`, …) with fallbacks, so light and dark themes both work.
- You edit a copy of the whole Config. Nothing is stored until you press Save, which sends only the Light Groups that changed. Unsaved changes survive leaving the panel.
- Changed groups are validated after a short delay (`validate`). The backend refuses a group with errors on Save; the others are still saved.
- The day is drawn by the browser's engine at once and corrected by `evaluate`.
- Moving a keyframe: with a mouse, drag it. With a finger, hold it first (300 ms), then drag; a tap only selects and a swipe scrolls. With the keyboard, ←/→ moves it 5 minutes.
- Cmd/Ctrl+Z undoes one step.
