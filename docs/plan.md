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
- **Group Light** `light.<group>`: brightness-only light. Shows `displayed_brightness`. `turn_on(brightness)` → `state_for_requested_brightness`. `turn_off` → all members off; Timeline keeps evaluating. `turn_on` from off → Dimmer Reset. Any Group Light adjustment ends Manual Hold. Attributes: active_timeline, previous_keyframe, next_keyframe, manual_hold, held_lights, paused, previewing, manual_hold_cause (summary of what caused the Manual Hold: the group's hold cause, else the most recently held light's; null when not on hold).
- **Timeline Pause** `switch.<group>_timeline` (on = running). Paused: no automatic commands; Group Light still switches/dims members using the current frame.
- **Auto On**: when the group is off and the segment's arriving keyframe has `auto_on`, switch on when the Transition starts (Blend: at previous.at; Fade: at fade start). Once per keyframe occurrence.
- **Reset Dimmer** (`reset_dimmer` keyframe flag): at keyframe arrival → Dimmer Reset and release all Manual Holds.
- **Manual Change** detection: state_changed for a member light whose context was not created by us and whose state differs (beyond thresholds) from last sent. Unavailable/unknown → not a Manual Change; on return to available, send the current target immediately. Hold Policy: Enforce → resend target; Hold Light → that light skipped until released; Hold Group → whole group skipped until released.
- **Member switched on** (#42): a member light going off → on with a Context that is not ours (its app, a Hue group, a switch paired to it, an automation targeting the bulb) is not a Manual Change when it agrees with the Timeline. Group off → the group switches on exactly as by the Group Light: on, Dimmer Reset, Manual Holds released, Taking control (every light its current target at once). Logged at INFO (`Keyframe Lights: <group> switched on: <light> switched on <source>`, source resolved as for Manual Changes). Group on and the light's target on → that light is sent its target at once. Group on and its target off, or the light (or group) on Manual Hold → ordinary Manual Change handling. Ignored while paused or previewing, and while our own command to that light is in flight (transition + grace, incl. our turn_off), so a late bridge report never switches a group back on; members switching on together (a Hue group) find the group already on and their take-control command in flight, so there is one take-control. Act at once (no `CONFIRM_S` wait) to keep the flash of the bulb's remembered state short. Switching a member off is unchanged.
- **Manual Change source and record** (`manual_change.py`, #34): the runtime keeps a bounded map (500 entries, 15 min) Context id → origin, filled from `automation_triggered` (name, entity_id), `script_started` (name, entity_id) and `call_service` (first `domain.service` per Context, the Context's user_id; our own Contexts are skipped). A Manual Change's source is resolved from its Context, then up to 4 levels of `parent_id`, newest first; the first level with a user_id → `user` (the user's name, plus the service), with an automation or script → `automation` / `script` (an automation that runs a script shares its Context: the automation wins). Otherwise a service call seen → `service` (`domain.service`); nothing at all → `device` (changed outside Home Assistant: the light itself, its app or bridge, a switch paired to it). Every Manual Change (every Hold Policy) becomes a `ManualChangeRecord`, is logged at INFO (`Keyframe Lights: Manual Change on <group>: <summary>`) and kept in the group's last 10 (`manual_changes`, newest first). The record that put the group on Hold Group is its `hold_cause`; under Hold Light each held light's is in `held_light_causes`. Causes are cleared whenever their hold is released (Group Light, Reset Dimmer, Auto On, `hold/release`, a held light back from unavailable); `manual_changes` is kept. All three are persisted in the Group Light's restore data.

  `ManualChangeRecord = {entity_id, light_name, at: ISO 8601 local with offset, policy: "enforce"|"hold_light"|"hold_group", source: "user"|"automation"|"script"|"service"|"device", source_name: str|null (user name / automation or script name / "domain.service" / null), source_entity_id: str|null (automation/script entity), service: str|null (e.g. "light.turn_on"), context_id, expected: LightSetting (what we last sent, quantised as the light reports it), observed: LightSetting, in_flight: bool (inside the transition window of our command), summary: str}`. Summary examples: "Bedroom night stand changed by automation 'Hue Dimmer Remote' at 11:26:03 — expected 77 % · 3831 K, got 15 %", "… changed outside Home Assistant (device or app) at …", "… changed by Steven via light.turn_on at …", "… changed by a light.turn_on service call at …". "got" lists only the parts that differ from "expected".
- **Releasing a Manual Hold** (`hold/release`): without `entity_id` the group's Manual Hold and every held light are released and the Timeline takes control (see Taking control); with `entity_id` only that light is released and sent its current target. Nothing is sent while the group is off, paused, previewing or (for a single light) still on Hold Group.
- **Taking control**: whenever the Timeline (re)takes control — Group Light on or adjusted, a member switched on while the group is off, resume from Timeline Pause, Reset Dimmer, Auto On, end of a Preview, a light back from unavailable — the controller forgets what it last sent to the affected lights and sends every driven light its current target immediately (1 s transition, or the remaining Fade). The in-flight window then starts from each light's actual state when the command goes out. (Lights may have been changed while we were not driving; comparing with stale last-sent values skipped them and then flagged their next report as a Manual Change, #28.)
- **Preview** (`preview.py`, owned by the runtime): plays a Timeline at speed (`preview/play`) or shows a Scene (`preview/scene`) on a Light Group's real lights; the group may be an unsaved draft. At start it captures the lights' current states and suspends every saved controller that has the group's id or any of its lights (`previewing: true` in status and on the Group Light): it sends nothing and detects no Manual Changes, and treats the Preview's Contexts as its own. Play: 24 h of wall-clock time from `start_minute` compressed into `duration_s`; one tick every max(0.5 s, 0.15 s × lights) of real time; each tick evaluates the frame (`segment_at` + `frame_for_segment`, no dimmer) and sends visible changes with transition = tick length. The selected Timeline is played as if assigned to every weekday, so the part past midnight is the same Timeline on the next date (Solar Keyframes resolved for that date). Scene: `resolve_light_setting` per light, 0.3 s transition. End: a suspended controller whose group is on, not paused and not on Manual Hold takes control again immediately (see Taking control); every other light gets its captured state back (on/off, brightness, colour temperature or xy/rgb, 1 s transition). A Preview never causes a Manual Hold and never changes the Dimmer Level. Group Light commands during a Preview update the group's state but send nothing until it ends.
- **Location changes** (core config updated): revalidate all groups; error-severity overlap issues → HA Repairs issue per group (`issue_registry`), runtime keeps using Pinning. Issue cleared when valid again.
- Persistence: `helpers.storage.Store` (`keyframe_lights.config`, version 1) holding `Config.to_dict()`. Runtime state (dimmer, holds and their causes, last 10 Manual Changes, paused, on/off) restored via RestoreEntity on the Group Light / switch.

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
| `keyframe_lights/status/subscribe` | — | subscription; each event `{status: runtime.status()}`; first event sent immediately. Per group: `{is_on, paused, dimmer_position, displayed_brightness, manual_hold: {group, lights}, active_timeline_id, previous_keyframe_id, next_keyframe_id, previewing, hold_cause: ManualChangeRecord \| null, held_light_causes: {entity_id: ManualChangeRecord}, manual_changes: [ManualChangeRecord] (last 10, newest first)}` |
| `keyframe_lights/hold/release` | `{group_id, entity_id?}` | `{}` — releases the group's Manual Hold (or only that light's); the Timeline takes control. Errors: `not_loaded`, `not_found` (unknown group, or entity_id not in the group) |
| `keyframe_lights/preview/play` | `{group: LightGroup (draft, unsaved ok), timeline_id, date: "YYYY-MM-DD", start_minute: int 0–1439 = 240, duration_s: float 1–86400 = 60}` | subscription (result first, then events). Each tick: `{minute: float, day_offset: 0\|1, done: false}` — `minute` is the simulated wall-clock minute of the day (0 ≤ minute < 1440), `day_offset` 1 = the day after `date`. Ticks run from `start_minute` of `date` to the same minute next day (last tick `{minute: start_minute, day_offset: 1}`), then `{done: true}` and the Preview ends. Errors: `invalid_format` (malformed group), `not_found` (unknown timeline_id), `evaluation_failed` (draft cannot be evaluated) |
| `keyframe_lights/preview/scene` | `{group: LightGroup (draft ok), scene: Scene}` | `{}`. Shows the Scene now; call again to update; ends 120 s after the last call |
| `keyframe_lights/preview/stop` | `{group_id}` | `{}` — also when nothing is running |

Preview semantics (`preview.py`): one Preview per group id; a new `preview/play` or `preview/scene` for that id replaces the running one (a replaced Play subscription gets `{done: true}`; the lights are not restored in between). A Preview ends on `preview/stop`, on unsubscribing its Play (unsubscribing a Play that already finished or was replaced is fine and changes nothing), when its Play finishes, after the Scene idle timeout, when the WebSocket connection that started it closes, and on unload. Messages are handled in order: a `preview/stop` followed at once by a new Preview never cancels the new one.

v1.2 still to add: `keyframe_lights/import_scene`.

## Panel (v1.0)

Sidebar panel `keyframe-lights` (custom element `keyframe-lights-panel`, receives `hass`, `narrow`, `route`, `panel`).

- **Groups**: list with live status (on/off, hold, paused, current keyframe); create/rename/delete; pick member lights (lights already in another group disabled); Hold Policy; update interval (advanced).
- **Scene library** per group: create/rename/duplicate/delete scenes; Scene Default plus per-light overrides; controls limited to each light's capabilities (brightness slider, kelvin slider within min/max, colour picker); Capture from current lights.
- **Timeline editor**: weekday tabs/assignment for the group's Timelines; a 24 h horizontal track with keyframes (drag Clock Keyframes; Solar Keyframes sit at their position for the selected date); keyframe inspector (kind, time or Sun Event/elevation/direction/offset, Compression slider, Clamp Window, scene, Transition kind, fade minutes, Easing preset, Auto On, Reset Dimmer); Yearly Span bands behind keyframes; date slider; playhead; colour strip per light from `evaluate`; validation issues shown inline and save blocked on errors.
- **Whole house** overview (toolbar button on the Light Groups list): every Light Group's Active Timeline for one date on a shared 24 h axis with a thin colour strip per light, live status badges, and draggable keyframes — Clock Keyframes change their time, Solar Keyframes their offset from the Sun Event (so they keep following the sun). Moves are drafts per Light Group, validated, and saved together; Clamp Window / Pinning effects are explained on the selected keyframe.
  - **Bulk edit** (#41, a one-off edit: no link between Light Groups is stored): Cmd/Ctrl/Shift-click toggles keyframes in a multi-selection across rows; **Select matching** adds every keyframe in other Light Groups with the same **Anchor** on the shown date's Active Timeline. Dragging (or arrow keys) shifts the whole selection by the same amount, each keyframe keeping its Anchor kind. With more than one keyframe selected, an edit panel shows each keyframe property as the shared value or Mixed (kind-specific fields only when all selected keyframes share the kind; no kind conversion) and light values with Absolute/Relative per property: relative brightness is proportional, clamped to 1–100 %; relative colour temperature is in kelvin, clamped per light to its min/max kelvin, and leaves RGB colours alone; relative changes the Scene Default and every per-light value that sets the property; absolute sets the Scene Default, and only with "Also replace per-light values" drops that property's per-light values. A Scene also used by unselected keyframes is either changed everywhere or (default) copied for the selected keyframes as "<Scene> (<time>)". Apply writes into the drafts (validated, Save all / Discard as before), shows before → after per keyframe and offers Undo last change. Preview on lights shows each affected group's edited Scene (`preview/scene`, one per group, kept alive) until toggled off or the view is left. Logic: `frontend/src/bulk-edit.ts` (unit tests in `frontend/test`).
- Works on phone width (stacked layout) and follows HA theme variables.
