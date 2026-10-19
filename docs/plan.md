# Keyframe Lights — build plan

Vocabulary: [CONTEXT.md](../CONTEXT.md). Packaging: [ADR 0001](adr/0001-custom-integration-with-sidebar-panel.md).

## Milestones

| Milestone | Scope |
|---|---|
| **v1.0** = M1 Core loop + M2 Sun | Light Groups; Group Light (on/off, dimming below neutral, linear response); scene library with Light Settings, Scene Default, Capture; Clock and Solar Keyframes; Sun Events incl. elevation and nearest-day fallback; Compression + Clamp Window; Yearly Span validation; Pinning + Repairs issue on location change; Blend/Fade with preset Easing Curves; perceptual brightness, mired and OKLab blending; Auto On; Timeline Pause; Hold Policy (Enforce / Hold Light / Hold Group); one or more Timelines per group by weekday; editor with playhead, date slider, Yearly Span bands, colour strips; update throttling |
| **v1.1** = M3 Dimmer depth | Per-light Dimmer Response curves (editor); Boost incl. off lights and neutral-white option; Dimmer Reset flag on keyframes |
| **v1.2** = M4 Living with it | Active Timeline `select` entity with day override; Preview on lights; play at speed; import from HA scene; per-light small steps |
| **Later** | Custom bézier handles; per-attribute curves; date-range Timelines; Lovelace status card |

The engine model already carries v1.1/v1.2 fields so no storage migration is needed later.

## Architecture

```
custom_components/keyframe_lights/
  engine/            pure Python, no HA imports, unit-tested in tests/engine
    model.py         dataclasses + to_dict/from_dict (storage and wire format)   [shared contract]
    solar.py         Sun Events, Compression, Clamp, Yearly Span
    timeline.py      resolve keyframes on a day, Active Timeline, segment_at, validation, Pinning
    easing.py        cubic bézier
    color.py         perceptual brightness, mired, OKLab, conversions, display_rgb
    scene.py         Scene Default merge, capability downgrade, Capture
    blend.py         blend two Light Settings
    evaluate.py      Light Group + moment -> Frame
    dimmer.py        Dimmer Level, neutral point, Dimmer Response, Boost
    throttle.py      visible-change thresholds, service-call building, small steps
  __init__.py, config_flow.py, store, runtime.py, controller, light.py, switch.py, repairs
                     HA layer, tested in tests/integration with pytest-homeassistant-custom-component
  websocket_api.py, panel.py     panel backend
  frontend/keyframe-lights-panel.js   built bundle (committed; HACS ships it)
frontend/            Lit + TypeScript source for the panel, built with Vite
```

### Runtime behaviour (HA layer)

- One controller per Light Group. Every `update_interval_s` (default 30 s): `evaluate_group` → `apply_dimmer` → for each light, `is_visible_change` vs last sent → `service_call` with `transition` = interval. Commands to lights in a group are staggered (spread over ~1 s). Fades, Group Light changes and Auto On are sent immediately with their own transition.
- **Group Light** `light.<group>`: brightness-only light. Shows `displayed_brightness`. `turn_on(brightness)` → `state_for_requested_brightness`. `turn_off` → all members off; Timeline keeps evaluating. `turn_on` from off → Dimmer Reset. Any Group Light adjustment ends Manual Hold. Attributes: active_timeline, previous_keyframe, next_keyframe, manual_hold, held_lights, paused, previewing.
- **Timeline Pause** `switch.<group>_timeline` (on = running). Paused: no automatic commands; Group Light still switches/dims members using the current frame.
- **Auto On**: when the group is off and the segment's arriving keyframe has `auto_on`, switch on when the Transition starts (Blend: at previous.at; Fade: at fade start). Once per keyframe occurrence.
- **Reset Dimmer** (`reset_dimmer` keyframe flag): at keyframe arrival → Dimmer Reset and release all Manual Holds.
- **Manual Change** detection: state_changed for a member light whose context was not created by us and whose state differs (beyond thresholds) from last sent. Unavailable/unknown → not a Manual Change; on return to available, send the current target immediately. Hold Policy: Enforce → resend target; Hold Light → that light skipped until released; Hold Group → whole group skipped until released.
- **Location changes** (core config updated): revalidate all groups; error-severity overlap issues → HA Repairs issue per group (`issue_registry`), runtime keeps using Pinning. Issue cleared when valid again.
- Persistence: `helpers.storage.Store` (`keyframe_lights.config`, version 1) holding `Config.to_dict()`. Runtime state (dimmer, holds, paused, on/off) restored via RestoreEntity on the Group Light / switch.

## WebSocket contract (panel ↔ backend)

All payloads use the `to_dict` shapes from `engine/model.py`. Times are local, `"HH:MM"`; datetimes ISO 8601 with offset. All commands require admin.

| type | request | response |
|---|---|---|
| `keyframe_lights/config` | — | `{config: Config, location: {latitude, longitude, elevation_m, time_zone}}` |
| `keyframe_lights/lights` | — | `{lights: [{entity_id, name, capabilities: Capabilities, group_id \| null, state: "on"\|"off"\|"unavailable"}]}` |
| `keyframe_lights/validate` | `{group: LightGroup}` | `{issues: [ValidationIssue]}` |
| `keyframe_lights/group/save` | `{group: LightGroup}` | `{saved: bool, issues: [ValidationIssue]}` — not saved when any issue has severity `error` |
| `keyframe_lights/group/delete` | `{group_id}` | `{}` |
| `keyframe_lights/evaluate` | `{group: LightGroup (draft, unsaved ok), timeline_id, date: "YYYY-MM-DD", step_minutes: 5}` | `{keyframes: [{keyframe_id, at: "HH:MM", pinned, span: {earliest: "HH:MM", latest: "HH:MM"}}], samples: [{minute, lights: {entity_id: LightSetting & {display_rgb: [r,g,b]}}}]}` |
| `keyframe_lights/capture` | `{entity_ids: [..]}` | `{lights: {entity_id: LightSetting}}` |
| `keyframe_lights/status/subscribe` | — | subscription; each event `{status: runtime.status()}`; first event sent immediately |

v1.2 adds `keyframe_lights/preview/start|set|stop` and `keyframe_lights/import_scene`.

## Panel (v1.0)

Sidebar panel `keyframe-lights` (custom element `keyframe-lights-panel`, receives `hass`, `narrow`, `route`, `panel`).

- **Groups**: list with live status (on/off, hold, paused, current keyframe); create/rename/delete; pick member lights (lights already in another group disabled); Hold Policy; update interval (advanced).
- **Scene library** per group: create/rename/duplicate/delete scenes; Scene Default plus per-light overrides; controls limited to each light's capabilities (brightness slider, kelvin slider within min/max, colour picker); Capture from current lights.
- **Timeline editor**: weekday tabs/assignment for the group's Timelines; a 24 h horizontal track with keyframes (drag Clock Keyframes; Solar Keyframes sit at their position for the selected date); keyframe inspector (kind, time or Sun Event/elevation/direction/offset, Compression slider, Clamp Window, scene, Transition kind, fade minutes, Easing preset, Auto On, Reset Dimmer); Yearly Span bands behind keyframes; date slider; playhead; colour strip per light from `evaluate`; validation issues shown inline and save blocked on errors.
- Works on phone width (stacked layout) and follows HA theme variables.
