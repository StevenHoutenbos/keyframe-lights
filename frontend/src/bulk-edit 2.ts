/**
 * Bulk editing of keyframes across Light Groups (Whole house view, #41).
 *
 * Pure and framework-free: everything here works on plain `LightGroup` objects
 * and returns new ones, so it can be unit-tested without a browser. A bulk edit
 * is a one-off change; no link between the edited Light Groups is stored.
 */

import type {
  Capabilities,
  ClampWindow,
  Direction,
  EasingPreset,
  Keyframe,
  LightGroup,
  LightSetting,
  Scene,
  SunEventKind,
  Timeline,
  TransitionKind,
} from "./types";
import {
  DEFAULT_MAX_KELVIN,
  DEFAULT_MIN_KELVIN,
  EASING_LABELS,
  MINUTES_PER_DAY,
  clone,
  describeSetting,
  emptySetting,
  formatClock,
  keyframeAnchorLabel,
  newId,
  parseClock,
} from "./util";

export type Groups = Record<string, LightGroup>;

/** One selected keyframe: its Light Group, the Timeline it is on, and its id. */
export interface KeyframeRef {
  groupId: string;
  timelineId: string;
  keyframeId: string;
}

export const refKey = (r: KeyframeRef) => `${r.groupId}/${r.timelineId}/${r.keyframeId}`;
export const sceneKey = (groupId: string, sceneId: string) => `${groupId}/${sceneId}`;

export function getKeyframe(groups: Groups, ref: KeyframeRef): Keyframe | undefined {
  return groups[ref.groupId]?.timelines[ref.timelineId]?.keyframes.find((k) => k.id === ref.keyframeId);
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const MAX_OFFSET = 720;

// --- Anchor & Select matching ------------------------------------------------------------

/**
 * What a keyframe's time is tied to: its clock time, or its Sun Event (with
 * elevation and direction for a sun elevation) plus offset. Compression, Clamp
 * Window and Scene are not part of it. `null` when the keyframe has no time yet.
 */
export function anchorKey(kf: Keyframe): string | null {
  if (kf.kind === "clock") {
    const m = parseClock(kf.clock_time);
    return m === null ? null : `clock ${m}`;
  }
  const s = kf.sun;
  if (!s) return null;
  const event = s.event === "elevation" ? `elevation ${s.elevation ?? 0} ${s.direction ?? "rising"}` : s.event;
  return `solar ${event} ${Math.round(s.offset_minutes ?? 0)}`;
}

export function sameAnchor(a: Keyframe, b: Keyframe): boolean {
  const k = anchorKey(a);
  return k !== null && k === anchorKey(b);
}

/**
 * Select matching: the selection plus every keyframe in other Light Groups, on
 * the Timeline shown for each (`shown`: group id -> Timeline id), with the same
 * Anchor as a selected keyframe.
 */
export function selectMatching(groups: Groups, shown: Record<string, string | undefined>, selection: KeyframeRef[]): KeyframeRef[] {
  const out = [...selection];
  const seen = new Set(selection.map(refKey));
  for (const ref of selection) {
    const source = getKeyframe(groups, ref);
    if (!source) continue;
    for (const group of Object.values(groups)) {
      if (group.id === ref.groupId) continue;
      const timelineId = shown[group.id];
      const timeline = timelineId ? group.timelines[timelineId] : undefined;
      for (const kf of timeline?.keyframes ?? []) {
        const candidate = { groupId: group.id, timelineId: timeline!.id, keyframeId: kf.id };
        if (seen.has(refKey(candidate)) || !sameAnchor(source, kf)) continue;
        seen.add(refKey(candidate));
        out.push(candidate);
      }
    }
  }
  return out;
}

// --- Keyframe properties --------------------------------------------------------------

export interface SunEventChoice {
  event: SunEventKind;
  elevation: number | null;
  direction: Direction | null;
}

/** Keyframe properties to write; a missing key is left alone. Kind-specific keys skip keyframes of the other kind. */
export interface KeyframePatch {
  /** Relative: Clock Keyframes move their time, Solar Keyframes their offset. */
  shiftMinutes?: number;
  /** Clock Keyframes only. */
  clockTime?: string;
  /** Solar Keyframes only. */
  sunEvent?: SunEventChoice;
  offsetMinutes?: number;
  compression?: number;
  clamp?: ClampWindow | null;
  transitionKind?: TransitionKind;
  fadeMinutes?: number;
  easing?: EasingPreset;
  autoOn?: boolean;
  resetDimmer?: boolean;
}

export function hasKeyframePatch(p: KeyframePatch): boolean {
  return Object.entries(p).some(([k, v]) => v !== undefined && !(k === "shiftMinutes" && v === 0));
}

/** Move a keyframe by `delta` minutes, keeping its Anchor kind (clock time or Solar offset). */
export function shiftKeyframe(kf: Keyframe, delta: number) {
  if (!delta) return;
  if (kf.kind === "clock") {
    const m = parseClock(kf.clock_time);
    if (m !== null) kf.clock_time = formatClock(clamp(m + delta, 0, MINUTES_PER_DAY - 1));
  } else if (kf.sun) {
    kf.sun.offset_minutes = clamp(Math.round((kf.sun.offset_minutes ?? 0) + delta), -MAX_OFFSET, MAX_OFFSET);
  }
}

export function patchKeyframe(kf: Keyframe, p: KeyframePatch) {
  if (kf.kind === "clock" && p.clockTime) kf.clock_time = p.clockTime.slice(0, 5);
  if (kf.kind === "solar" && kf.sun) {
    const sun = kf.sun;
    if (p.sunEvent) {
      sun.event = p.sunEvent.event;
      sun.elevation = p.sunEvent.event === "elevation" ? (p.sunEvent.elevation ?? 0) : null;
      sun.direction = p.sunEvent.event === "elevation" ? (p.sunEvent.direction ?? "setting") : null;
    }
    if (p.offsetMinutes !== undefined) sun.offset_minutes = clamp(Math.round(p.offsetMinutes), -MAX_OFFSET, MAX_OFFSET);
    if (p.compression !== undefined) sun.compression = clamp(p.compression, 0, 100);
    if (p.clamp !== undefined) sun.clamp = p.clamp ? { ...p.clamp } : null;
  }
  if (p.shiftMinutes) shiftKeyframe(kf, p.shiftMinutes);
  if (p.transitionKind) kf.transition.kind = p.transitionKind;
  if (p.fadeMinutes !== undefined) kf.transition.fade_minutes = Math.max(0.5, p.fadeMinutes);
  if (p.easing) kf.transition.easing = { preset: p.easing, bezier: null };
  if (p.autoOn !== undefined) kf.auto_on = p.autoOn;
  if (p.resetDimmer !== undefined) kf.reset_dimmer = p.resetDimmer;
}

/**
 * Where a patched keyframe lands on the shown date, given where it was:
 * known for Clock Keyframes and for Solar Keyframes whose offset alone changed.
 */
function minuteAfter(before: Keyframe, after: Keyframe, minuteBefore: number | null): number | null {
  if (after.kind === "clock") return parseClock(after.clock_time);
  if (minuteBefore === null || !before.sun || !after.sun) return null;
  const { offset_minutes: a, ...restBefore } = before.sun;
  const { offset_minutes: b, ...restAfter } = after.sun;
  if (JSON.stringify(restBefore) !== JSON.stringify(restAfter)) return null;
  return clamp(minuteBefore + (b - a), 0, MINUTES_PER_DAY - 1);
}

/** Re-sort a Timeline by time, only when every keyframe's time is known. */
function sortTimeline(tl: Timeline, minuteOf: (kf: Keyframe) => number | null) {
  const times = new Map(tl.keyframes.map((k) => [k.id, minuteOf(k)]));
  if ([...times.values()].every((m) => m !== null)) {
    tl.keyframes = [...tl.keyframes].sort((a, b) => times.get(a.id)! - times.get(b.id)!);
  }
}

// --- Light values -------------------------------------------------------------------------

export type BrightnessChange =
  | { mode: "absolute"; value: number; replaceOverrides: boolean }
  /** Proportional: -20 multiplies by 0.8. */
  | { mode: "relative"; percent: number };

export type KelvinChange =
  | { mode: "absolute"; value: number; replaceOverrides: boolean }
  | { mode: "relative"; delta: number };

/** Light values to write; a missing key is left alone. On/off is absolute only. */
export interface LightChange {
  on?: { value: boolean; replaceOverrides: boolean };
  brightness?: BrightnessChange;
  kelvin?: KelvinChange;
}

export function hasLightChange(c: LightChange): boolean {
  if (c.on) return true;
  if (c.brightness && !(c.brightness.mode === "relative" && !c.brightness.percent)) return true;
  if (c.kelvin && !(c.kelvin.mode === "relative" && !c.kelvin.delta)) return true;
  return false;
}

/** For a Scene that is also used by keyframes that are not selected. */
export type SceneChoice = "everywhere" | "selected";

export interface BulkEdit {
  keyframe: KeyframePatch;
  light: LightChange;
  /** By `sceneKey`; missing = "selected" (copy the Scene for the selected keyframes). */
  sceneChoices: Record<string, SceneChoice>;
}

export interface BulkContext {
  /** The current Light Groups (unsaved drafts over what is stored). */
  groups: Groups;
  selection: KeyframeRef[];
  capabilities: (entityId: string) => Capabilities;
  lightName?: (entityId: string) => string;
  /** Minute of day of a keyframe on the shown date, for keeping Timeline order. */
  minuteOf?: (groupId: string, kf: Keyframe) => number | null;
  /** Id for the copy of a shared Scene (by `sceneKey`); lets repeated dry runs give the same ids. Default: a new id. */
  copyId?: (sceneKey: string) => string;
}

/** One light (or the Scene Default when `entityId` is null) in one Scene, for the panel's notes. */
export interface LightNote {
  groupId: string;
  groupName: string;
  sceneName: string;
  entityId: string | null;
  lightName: string;
  /** e.g. "35%", "2202 K". */
  detail: string;
}

export interface CopyNote {
  groupId: string;
  groupName: string;
  from: string;
  to: string;
}

export interface BulkNotes {
  /** Colour temperatures held at a light's min/max kelvin. */
  clamped: LightNote[];
  /** RGB colours a relative colour temperature left alone. */
  rgbSkipped: LightNote[];
  /** Absolute values that per-light Light Settings keep (not replaced). */
  kept: { property: LightProperty; notes: LightNote[] }[];
  /** Per-light values dropped by "Also replace per-light values". */
  replaced: { property: LightProperty; notes: LightNote[] }[];
  copies: CopyNote[];
}

export type LightProperty = "on" | "brightness" | "kelvin";
export const LIGHT_PROPERTY_LABELS: Record<LightProperty, string> = {
  on: "power",
  brightness: "brightness",
  kelvin: "colour",
};

export interface BulkResult {
  /** The Light Groups that changed (new objects), by id. */
  groups: Groups;
  /** Where moved keyframes land on the shown date, when known ("groupId/keyframeId"). */
  minutes: Record<string, number>;
  notes: BulkNotes;
}

function kelvinRange(caps: Capabilities): [number, number] {
  return [caps.min_kelvin ?? DEFAULT_MIN_KELVIN, caps.max_kelvin ?? DEFAULT_MAX_KELVIN];
}

/** The widest colour temperature range of the group's lights (what a Scene Default may hold). */
function groupKelvinRange(group: LightGroup, capabilities: (id: string) => Capabilities): [number, number] {
  const ranges = group.lights.map(capabilities).filter((c) => c.color_temp).map(kelvinRange);
  if (!ranges.length) return [DEFAULT_MIN_KELVIN, DEFAULT_MAX_KELVIN];
  return [Math.min(...ranges.map((r) => r[0])), Math.max(...ranges.map((r) => r[1]))];
}

const hasColour = (s: LightSetting | null | undefined) => !!s && (s.color_temp_kelvin !== null || s.rgb_color !== null);
const isEmpty = (s: LightSetting) => s.on === null && s.brightness === null && s.color_temp_kelvin === null && s.rgb_color === null;

/** Relative brightness: proportional, kept within 1-100 % so it never switches a light off (0 stays 0). */
export function scaleBrightness(value: number, percent: number): number {
  if (value <= 0) return value;
  return clamp(Math.round(value * (1 + percent / 100)), 1, 100);
}

interface SceneTarget {
  groupId: string;
  sceneId: string;
  refs: KeyframeRef[];
}

/** Every Scene used by the selection, once, with the selected keyframes that use it. */
function sceneTargets(groups: Groups, selection: KeyframeRef[]): SceneTarget[] {
  const out = new Map<string, SceneTarget>();
  for (const ref of selection) {
    const kf = getKeyframe(groups, ref);
    if (!kf || !groups[ref.groupId].scenes[kf.scene_id]) continue;
    const key = sceneKey(ref.groupId, kf.scene_id);
    const t = out.get(key) ?? { groupId: ref.groupId, sceneId: kf.scene_id, refs: [] };
    t.refs.push(ref);
    out.set(key, t);
  }
  return [...out.values()];
}

export interface SharedScene {
  groupId: string;
  groupName: string;
  sceneId: string;
  sceneName: string;
  selected: KeyframeRef[];
  /** Keyframes (any Timeline of the group) that use the Scene but are not selected. */
  others: KeyframeRef[];
}

/** Scenes of the selection that keyframes outside the selection also use. */
export function sharedScenes(groups: Groups, selection: KeyframeRef[]): SharedScene[] {
  const selected = new Set(selection.map(refKey));
  const out: SharedScene[] = [];
  for (const t of sceneTargets(groups, selection)) {
    const group = groups[t.groupId];
    const others: KeyframeRef[] = [];
    for (const tl of Object.values(group.timelines)) {
      for (const kf of tl.keyframes) {
        const ref = { groupId: group.id, timelineId: tl.id, keyframeId: kf.id };
        if (kf.scene_id === t.sceneId && !selected.has(refKey(ref))) others.push(ref);
      }
    }
    if (others.length) {
      out.push({
        groupId: group.id,
        groupName: group.name,
        sceneId: t.sceneId,
        sceneName: group.scenes[t.sceneId].name,
        selected: t.refs,
        others,
      });
    }
  }
  return out;
}

/** A keyframe's time as people read it: "23:30" or "Sunset + 30 min". */
export function keyframeTimeLabel(kf: Keyframe): string {
  return keyframeAnchorLabel(kf);
}

/** Name for the copy of a shared Scene: "wind down (23:30)", unique within the group. */
export function copyName(group: LightGroup, sceneName: string, keyframes: Keyframe[]): string {
  const labels = [...new Set(keyframes.map(keyframeTimeLabel))];
  const base = `${sceneName} (${labels.join(", ")})`;
  const taken = new Set(Object.values(group.scenes).map((s) => s.name));
  if (!taken.has(base)) return base;
  for (let i = 2; ; i++) if (!taken.has(`${base} ${i}`)) return `${base} ${i}`;
}

function applyToScene(
  scene: Scene,
  group: LightGroup,
  change: LightChange,
  ctx: BulkContext,
  notes: BulkNotes,
  propNotes: { kept: Record<LightProperty, LightNote[]>; replaced: Record<LightProperty, LightNote[]> },
) {
  const name = ctx.lightName ?? ((id: string) => id);
  const note = (entityId: string | null, detail: string): LightNote => ({
    groupId: group.id,
    groupName: group.name,
    sceneName: scene.name,
    entityId,
    lightName: entityId ? name(entityId) : "Scene Default",
    detail,
  });
  const overrides = () => Object.entries(scene.lights);
  const def = () => (scene.default = scene.default ?? emptySetting());
  const dropEmpty = () => {
    for (const [id, s] of overrides()) if (isEmpty(s)) delete scene.lights[id];
  };

  // --- power: absolute only
  if (change.on) {
    def().on = change.on.value;
    for (const [id, s] of overrides()) {
      if (s.on === null) continue;
      if (change.on.replaceOverrides) {
        propNotes.replaced.on.push(note(id, s.on ? "On" : "Off"));
        s.on = null;
      } else propNotes.kept.on.push(note(id, s.on ? "On" : "Off"));
    }
  }

  // --- brightness
  const b = change.brightness;
  if (b?.mode === "absolute") {
    def().brightness = clamp(Math.round(b.value), 1, 100);
    for (const [id, s] of overrides()) {
      if (s.brightness === null) continue;
      if (b.replaceOverrides) {
        propNotes.replaced.brightness.push(note(id, `${Math.round(s.brightness)}%`));
        s.brightness = null;
      } else propNotes.kept.brightness.push(note(id, `${Math.round(s.brightness)}%`));
    }
  } else if (b?.mode === "relative" && b.percent) {
    if (scene.default && scene.default.brightness !== null) {
      scene.default.brightness = scaleBrightness(scene.default.brightness, b.percent);
    }
    for (const [, s] of overrides()) if (s.brightness !== null) s.brightness = scaleBrightness(s.brightness, b.percent);
  }

  // --- colour temperature
  const k = change.kelvin;
  const [groupLo, groupHi] = groupKelvinRange(group, ctx.capabilities);
  /** Lights that show the Scene Default's colour and would be held at their own range for `target`. */
  const clampInheriting = (target: number) => {
    for (const id of group.lights) {
      if (hasColour(scene.lights[id])) continue;
      const caps = ctx.capabilities(id);
      if (!caps.color_temp) continue;
      const [lo, hi] = kelvinRange(caps);
      const shown = clamp(target, lo, hi);
      if (shown !== target) notes.clamped.push(note(id, `${shown} K`));
    }
  };
  if (k?.mode === "absolute") {
    const value = Math.round(k.value);
    const d = def();
    d.color_temp_kelvin = clamp(value, groupLo, groupHi);
    d.rgb_color = null;
    clampInheriting(value);
    for (const [id, s] of overrides()) {
      if (!hasColour(s)) continue;
      const detail = s.rgb_color ? "colour" : `${s.color_temp_kelvin} K`;
      if (k.replaceOverrides) {
        propNotes.replaced.kelvin.push(note(id, detail));
        s.color_temp_kelvin = null;
        s.rgb_color = null;
        const caps = ctx.capabilities(id);
        if (caps.color_temp) {
          const [lo, hi] = kelvinRange(caps);
          if (clamp(value, lo, hi) !== value) notes.clamped.push(note(id, `${clamp(value, lo, hi)} K`));
        }
      } else propNotes.kept.kelvin.push(note(id, detail));
    }
  } else if (k?.mode === "relative" && k.delta) {
    const d = scene.default;
    if (d && d.color_temp_kelvin !== null) {
      const target = Math.round(d.color_temp_kelvin + k.delta);
      d.color_temp_kelvin = clamp(target, groupLo, groupHi);
      clampInheriting(target);
    } else if (d?.rgb_color) {
      notes.rgbSkipped.push(note(null, "colour"));
    }
    for (const [id, s] of overrides()) {
      if (s.color_temp_kelvin !== null) {
        const caps = ctx.capabilities(id);
        const [lo, hi] = caps.color_temp ? kelvinRange(caps) : [DEFAULT_MIN_KELVIN, DEFAULT_MAX_KELVIN];
        const target = Math.round(s.color_temp_kelvin + k.delta);
        s.color_temp_kelvin = clamp(target, lo, hi);
        if (s.color_temp_kelvin !== target) notes.clamped.push(note(id, `${s.color_temp_kelvin} K`));
      } else if (s.rgb_color) {
        notes.rgbSkipped.push(note(id, "colour"));
      }
    }
  }
  dropEmpty();
}

/**
 * Apply a bulk edit to the selected keyframes. Keyframe properties are written
 * to every selected keyframe; light values to each Scene the selection uses,
 * once per Scene. A Scene also used by unselected keyframes is copied for the
 * selected ones unless its choice is "everywhere".
 */
export function applyBulk(ctx: BulkContext, edit: BulkEdit): BulkResult {
  const work: Groups = {};
  const get = (id: string) => (work[id] ??= clone(ctx.groups[id]));
  const minutes: Record<string, number> = {};
  const notes: BulkNotes = { clamped: [], rgbSkipped: [], kept: [], replaced: [], copies: [] };
  const selection = ctx.selection.filter((r) => getKeyframe(ctx.groups, r));

  // 1. Keyframe properties.
  if (hasKeyframePatch(edit.keyframe)) {
    const touched = new Map<string, { groupId: string; timelineId: string }>();
    const known = new Map<string, number | null>();
    for (const ref of selection) {
      const before = getKeyframe(ctx.groups, ref)!;
      get(ref.groupId);
      const kf = getKeyframe(work, ref)!;
      patchKeyframe(kf, edit.keyframe);
      const m = minuteAfter(before, kf, ctx.minuteOf?.(ref.groupId, before) ?? null);
      known.set(`${ref.groupId}/${kf.id}`, m);
      if (m !== null) minutes[`${ref.groupId}/${kf.id}`] = m;
      touched.set(`${ref.groupId}/${ref.timelineId}`, { groupId: ref.groupId, timelineId: ref.timelineId });
    }
    for (const { groupId, timelineId } of touched.values()) {
      const tl = work[groupId].timelines[timelineId];
      sortTimeline(tl, (k) => {
        const key = `${groupId}/${k.id}`;
        return known.has(key) ? known.get(key)! : (ctx.minuteOf?.(groupId, k) ?? null);
      });
    }
  }

  // 2. Light values, once per Scene.
  if (hasLightChange(edit.light)) {
    const propNotes = {
      kept: { on: [], brightness: [], kelvin: [] } as Record<LightProperty, LightNote[]>,
      replaced: { on: [], brightness: [], kelvin: [] } as Record<LightProperty, LightNote[]>,
    };
    const shared = new Map(sharedScenes(ctx.groups, selection).map((s) => [sceneKey(s.groupId, s.sceneId), s]));
    for (const target of sceneTargets(ctx.groups, selection)) {
      const group = get(target.groupId);
      let scene = group.scenes[target.sceneId];
      const key = sceneKey(target.groupId, target.sceneId);
      if (shared.has(key) && (edit.sceneChoices[key] ?? "selected") === "selected") {
        const keyframes = target.refs.map((r) => getKeyframe(work, r)!);
        const copy: Scene = { ...clone(scene), id: ctx.copyId?.(key) ?? newId(), name: copyName(group, scene.name, keyframes) };
        group.scenes[copy.id] = copy;
        for (const kf of keyframes) kf.scene_id = copy.id;
        notes.copies.push({ groupId: group.id, groupName: group.name, from: scene.name, to: copy.name });
        scene = copy;
      }
      applyToScene(scene, group, edit.light, ctx, notes, propNotes);
    }
    for (const p of ["on", "brightness", "kelvin"] as LightProperty[]) {
      if (propNotes.kept[p].length) notes.kept.push({ property: p, notes: propNotes.kept[p] });
      if (propNotes.replaced[p].length) notes.replaced.push({ property: p, notes: propNotes.replaced[p] });
    }
  }

  const groups: Groups = {};
  for (const [id, g] of Object.entries(work)) if (JSON.stringify(g) !== JSON.stringify(ctx.groups[id])) groups[id] = g;
  return { groups, minutes, notes };
}

// --- Shared / Mixed values ------------------------------------------------------------------

export type Shared<T> = { mixed: false; value: T } | { mixed: true };

/** The common value of `values`, or Mixed. An empty list is "not mixed" with an undefined value. */
export function shared<T>(values: T[]): Shared<T> {
  if (!values.length) return { mixed: false, value: undefined as T };
  const first = JSON.stringify(values[0]);
  return values.every((v) => JSON.stringify(v) === first) ? { mixed: false, value: values[0] } : { mixed: true };
}

export interface SelectionSummary {
  count: number;
  groupCount: number;
  allClock: boolean;
  allSolar: boolean;
  clockTime: Shared<string | null>;
  sunEvent: Shared<SunEventChoice>;
  offset: Shared<number>;
  compression: Shared<number>;
  clamp: Shared<ClampWindow | null>;
  transitionKind: Shared<TransitionKind>;
  fadeMinutes: Shared<number>;
  easing: Shared<EasingPreset | "custom">;
  autoOn: Shared<boolean>;
  resetDimmer: Shared<boolean>;
  /** Scene Default values of the Scenes used (each Scene once). */
  on: Shared<boolean | null>;
  brightness: Shared<number | null>;
  kelvin: Shared<number | null>;
}

export function summarize(groups: Groups, selection: KeyframeRef[]): SelectionSummary {
  const kfs = selection.map((r) => getKeyframe(groups, r)).filter((k): k is Keyframe => !!k);
  const clock = kfs.filter((k) => k.kind === "clock");
  const solar = kfs.filter((k) => k.kind === "solar" && k.sun);
  const defaults = sceneTargets(groups, selection).map((t) => groups[t.groupId].scenes[t.sceneId].default ?? emptySetting());
  return {
    count: kfs.length,
    groupCount: new Set(selection.map((r) => r.groupId)).size,
    allClock: kfs.length > 0 && clock.length === kfs.length,
    allSolar: kfs.length > 0 && solar.length === kfs.length,
    clockTime: shared(clock.map((k) => k.clock_time)),
    sunEvent: shared(solar.map((k) => ({ event: k.sun!.event, elevation: k.sun!.elevation, direction: k.sun!.direction }))),
    offset: shared(solar.map((k) => k.sun!.offset_minutes)),
    compression: shared(solar.map((k) => k.sun!.compression)),
    clamp: shared(solar.map((k) => k.sun!.clamp)),
    transitionKind: shared(kfs.map((k) => k.transition.kind)),
    fadeMinutes: shared(kfs.map((k) => k.transition.fade_minutes)),
    easing: shared(kfs.map((k) => (k.transition.easing.bezier ? "custom" : k.transition.easing.preset))),
    autoOn: shared(kfs.map((k) => k.auto_on)),
    resetDimmer: shared(kfs.map((k) => k.reset_dimmer)),
    on: shared(defaults.map((d) => d.on)),
    brightness: shared(defaults.map((d) => d.brightness)),
    kelvin: shared(defaults.map((d) => (d.rgb_color ? null : d.color_temp_kelvin))),
  };
}

// --- Before → after -------------------------------------------------------------------------

function clampLabel(c: ClampWindow | null): string {
  if (!c || (!c.earliest && !c.latest)) return "None";
  if (c.earliest && c.latest) return `${c.earliest}–${c.latest}`;
  return c.earliest ? `not before ${c.earliest}` : `not after ${c.latest}`;
}

/** Everything a bulk edit can change about one keyframe, as readable label/value pairs. */
export function describeKeyframe(group: LightGroup, kf: Keyframe, lightName: (id: string) => string = (id) => id): [string, string][] {
  const t = kf.transition;
  const scene = group.scenes[kf.scene_id];
  const out: [string, string][] = [["Time", keyframeTimeLabel(kf)]];
  if (kf.kind === "solar" && kf.sun) {
    out.push(["Compression", `${Math.round(kf.sun.compression)}%`], ["Clamp Window", clampLabel(kf.sun.clamp)]);
  }
  out.push(
    ["Transition", t.kind === "fade" ? `Fade ${t.fade_minutes} min` : "Blend"],
    ["Easing Curve", t.easing.bezier ? "Custom" : EASING_LABELS[t.easing.preset]],
    ["Auto On", kf.auto_on ? "Yes" : "No"],
    ["Reset Dimmer", kf.reset_dimmer ? "Yes" : "No"],
    ["Scene", scene?.name ?? "Unknown Scene"],
  );
  if (scene) {
    out.push(["Scene Default", describeSetting(scene.default ?? emptySetting())]);
    const ids = [...group.lights.filter((id) => scene.lights[id]), ...Object.keys(scene.lights).filter((id) => !group.lights.includes(id))];
    for (const id of ids) out.push([lightName(id), describeSetting(scene.lights[id])]);
  }
  return out;
}

export interface ChangeRow {
  ref: KeyframeRef;
  groupName: string;
  /** The keyframe's time before the change. */
  keyframe: string;
  changes: { label: string; before: string; after: string }[];
}

/** Each selected keyframe's before → after, listing only what changed. */
export function diffSelection(
  before: Groups,
  after: Groups,
  selection: KeyframeRef[],
  lightName?: (id: string) => string,
): ChangeRow[] {
  const rows: ChangeRow[] = [];
  for (const ref of selection) {
    const a = getKeyframe(before, ref);
    const b = getKeyframe(after, ref) ?? a;
    if (!a || !b) continue;
    const da = new Map(describeKeyframe(before[ref.groupId], a, lightName));
    const db = new Map(describeKeyframe(after[ref.groupId] ?? before[ref.groupId], b, lightName));
    const labels = [...new Set([...da.keys(), ...db.keys()])];
    const changes = labels
      .filter((l) => da.get(l) !== db.get(l))
      .map((label) => ({ label, before: da.get(label) ?? "Scene Default", after: db.get(label) ?? "Scene Default" }));
    rows.push({ ref, groupName: before[ref.groupId].name, keyframe: keyframeTimeLabel(a), changes });
  }
  return rows.sort((x, y) => x.groupName.localeCompare(y.groupName));
}
