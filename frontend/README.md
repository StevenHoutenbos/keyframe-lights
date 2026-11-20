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
  keyframe-lights-panel.ts   root element: loading, status subscription, draft/Save/Discard, in-panel dialogs and toasts
  api.ts                     WebSocket command wrappers
  types.ts                   wire types mirroring engine/model.py to_dict shapes
  preview.ts                 Preview on lights: one Preview per Light Group, Scene preview controllers
  bulk-edit.ts               framework-free bulk edit logic: Anchor matching, absolute/relative light values, Scene copies
  defaults.ts, util.ts, styles.ts, icons.ts
  components/
    kl-groups-view.ts        Light Groups list with live status
    kl-group-editor.ts       tabs + validation summary for the draft Light Group
    kl-group-settings.ts     name, member lights, Hold Policy, update interval
    kl-scene-library.ts      Scenes, Scene Default, per-light Light Settings, Capture
    kl-light-setting-editor.ts
    kl-house-view.ts         Whole house: every group's Active Timeline, multi-selection, drag, drafts, Save all
    kl-bulk-edit-panel.ts    bulk edit of a multi-selection (form, notes, shared Scenes, Apply/Undo, Preview on lights)
    kl-timeline-editor.ts    Timelines/weekdays, date slider, evaluate (debounced), keyframe add/sort
    kl-play-day.ts           "Play day": plays the Timeline for the chosen date on the real lights, 24 h in 60 s
    kl-timeline-track.ts     24 h track: Yearly Span bands, draggable Clock Keyframes, colour strips, playhead
    kl-keyframe-inspector.ts all keyframe fields
dev/                         mock backend + sample data (not bundled)
test/                        vitest unit tests (not bundled)
```

## How the panel behaves

- The panel uses no `ha-*` elements, because a `panel_custom` can't rely on them being loaded. All styling comes from Home Assistant theme variables (`--primary-color`, `--card-background-color`, `--primary-text-color`, `--divider-color`, …) with fallbacks, so light and dark themes both work.
- You edit a draft copy of a Light Group. Nothing is stored until you press Save (`group/save`).
- The draft is validated after each change, with a short delay (`validate`). Issues show inline and on the tabs. Save stays disabled while any issue has error severity.
- If you leave a Light Group with unsaved changes, the panel asks you to confirm in its own dialog. It never uses a browser dialog.
- The colour strips come from `evaluate`, sent with the unsaved draft. The panel debounces these calls. If the draft can't be evaluated yet (`evaluation_failed`), the panel shows a hint instead of an error.
- Keyboard:
  - Tabs: arrow keys.
  - Clock Keyframe on the track: ←/→ moves 5 min, Shift moves 1 min, PageUp/PageDown move 1 h.
  - Whole house: the same keys move the whole selection; Enter selects a keyframe, Cmd/Ctrl/Shift+Enter adds or removes it, Esc clears the selection.
  - Dialogs: Esc cancels.
