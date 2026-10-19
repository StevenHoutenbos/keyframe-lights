/**
 * A rough stand-in for the Python engine, good enough to make the panel feel
 * real during development: NOAA-style sun positions, Compression, Clamp
 * Window, Yearly Spans, Pinning, linear Blend/Fade with bézier easing, and a
 * simplified validation. Not a reference implementation.
 */

import type {
  Capabilities,
  DisplaySetting,
  EasingPreset,
  EvaluateResponse,
  Keyframe,
  LightGroup,
  LightSetting,
  Location,
  RGB,
  SunSpec,
  Timeline,
  ValidationIssue,
} from "../src/types";
import { formatClock, kelvinToRgb, parseClock } from "../src/util";

const RAD = Math.PI / 180;
const DAY_MS = 86_400_000;

// --- time zone ------------------------------------------------------------------

const offsetCache = new Map<string, number>();

/** Minutes the zone is ahead of UTC at local noon on the given UTC date. */
function zoneOffsetMinutes(timeZone: string, y: number, m: number, d: number): number {
  const key = `${timeZone}|${y}-${m}-${d}`;
  const cached = offsetCache.get(key);
  if (cached !== undefined) return cached;
  const instant = new Date(Date.UTC(y, m - 1, d, 12));
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
  }).formatToParts(instant);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  const local = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"));
  const offset = Math.round((local - instant.getTime()) / 60000);
  offsetCache.set(key, offset);
  return offset;
}

// --- sun ------------------------------------------------------------------------------

interface Day {
  y: number;
  m: number;
  d: number;
  n: number; // day of year, 1-based
}

function dayFromDate(date: string): Day {
  const [y, m, d] = date.split("-").map(Number);
  return { y, m, d, n: Math.round((Date.UTC(y, m - 1, d) - Date.UTC(y, 0, 1)) / DAY_MS) + 1 };
}

function dayFromOrdinal(y: number, n: number): Day {
  const dt = new Date(Date.UTC(y, 0, n));
  return { y: dt.getUTCFullYear(), m: dt.getUTCMonth() + 1, d: dt.getUTCDate(), n };
}

/** Sun Event in local minutes after midnight, or null when it doesn't occur that day. */
function rawEvent(spec: SunSpec, day: Day, loc: Location): number | null {
  const g = ((2 * Math.PI) / 365) * (day.n - 1);
  const eqTime =
    229.18 *
    (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
  const decl =
    0.006918 -
    0.399912 * Math.cos(g) +
    0.070257 * Math.sin(g) -
    0.006758 * Math.cos(2 * g) +
    0.000907 * Math.sin(2 * g) -
    0.002697 * Math.cos(3 * g) +
    0.00148 * Math.sin(3 * g);
  const noonUtc = 720 - 4 * loc.longitude - eqTime;
  const offset = zoneOffsetMinutes(loc.time_zone, day.y, day.m, day.d);
  if (spec.event === "noon") return noonUtc + offset;

  let altitude: number;
  let rising: boolean;
  switch (spec.event) {
    case "sunrise":
      altitude = -0.833;
      rising = true;
      break;
    case "sunset":
      altitude = -0.833;
      rising = false;
      break;
    case "dawn":
      altitude = -6;
      rising = true;
      break;
    case "dusk":
      altitude = -6;
      rising = false;
      break;
    default:
      altitude = spec.elevation ?? 0;
      rising = spec.direction !== "setting";
  }
  const lat = loc.latitude * RAD;
  const cosH = (Math.sin(altitude * RAD) - Math.sin(lat) * Math.sin(decl)) / (Math.cos(lat) * Math.cos(decl));
  if (cosH < -1 || cosH > 1) return null;
  const h = Math.acos(cosH) / RAD;
  return (rising ? noonUtc - 4 * h : noonUtc + 4 * h) + offset;
}

/** Event + offset, falling back to the nearest day on which the event occurs. */
function eventWithFallback(spec: SunSpec, day: Day, loc: Location): number {
  for (let delta = 0; delta <= 183; delta++) {
    for (const sign of delta ? [-1, 1] : [1]) {
      const v = rawEvent(spec, dayFromOrdinal(day.y, day.n + sign * delta), loc);
      if (v !== null) return v + spec.offset_minutes;
    }
  }
  return 720 + spec.offset_minutes;
}

const profileCache = new Map<string, { values: number[]; min: number; max: number }>();

function yearlyProfile(spec: SunSpec, year: number, loc: Location) {
  const key = JSON.stringify([spec.event, spec.elevation, spec.direction, spec.offset_minutes, year, loc]);
  let p = profileCache.get(key);
  if (!p) {
    const n = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0 ? 366 : 365;
    const values = Array.from({ length: n }, (_, i) => eventWithFallback(spec, dayFromOrdinal(year, i + 1), loc));
    p = { values, min: Math.min(...values), max: Math.max(...values) };
    profileCache.set(key, p);
  }
  return p;
}

function compressAndClamp(spec: SunSpec, raw: number, mid: number): number {
  let t = mid + ((raw - mid) * Math.max(0, Math.min(100, spec.compression))) / 100;
  const lo = parseClock(spec.clamp?.earliest);
  const hi = parseClock(spec.clamp?.latest);
  if (lo !== null) t = Math.max(lo, t);
  if (hi !== null) t = Math.min(hi, t);
  return t;
}

export function solarTime(spec: SunSpec, date: string, loc: Location): number {
  const day = dayFromDate(date);
  const p = yearlyProfile(spec, day.y, loc);
  return compressAndClamp(spec, p.values[day.n - 1], (p.min + p.max) / 2);
}

export function yearlySpan(kf: Keyframe, year: number, loc: Location): [number, number] | null {
  if (kf.kind === "clock") {
    const m = parseClock(kf.clock_time);
    return m === null ? null : [m, m];
  }
  if (!kf.sun) return null;
  const spec = kf.sun;
  const p = yearlyProfile(spec, year, loc);
  const mid = (p.min + p.max) / 2;
  const values = p.values.map((v) => compressAndClamp(spec, v, mid));
  return [Math.min(...values), Math.max(...values)];
}

// --- placing keyframes ------------------------------------------------------------------

interface Placed {
  kf: Keyframe;
  minute: number;
  pinned: boolean;
}

export function resolveKeyframes(timeline: Timeline, date: string, loc: Location): Placed[] {
  const placed: Placed[] = [];
  for (const kf of timeline.keyframes) {
    let minute: number | null = null;
    if (kf.kind === "clock") minute = parseClock(kf.clock_time);
    else if (kf.sun) minute = Math.round(solarTime(kf.sun, date, loc));
    if (minute === null) continue;
    minute = Math.max(0, Math.min(1439, minute));
    let pinned = false;
    const prev = placed[placed.length - 1];
    if (prev && minute <= prev.minute && kf.kind === "solar") {
      minute = Math.min(1439, prev.minute + 1);
      pinned = true;
    }
    placed.push({ kf, minute, pinned });
  }
  return placed;
}

// --- scenes & blending ------------------------------------------------------------------------

interface Resolved {
  on: boolean;
  brightness: number;
  kelvin: number | null;
  rgb: RGB | null;
}

function resolveSetting(group: LightGroup, sceneId: string, entityId: string, caps: Capabilities): Resolved {
  const scene = group.scenes[sceneId];
  const d = scene?.default;
  const o = scene?.lights[entityId];
  const pick = <K extends keyof LightSetting>(k: K): LightSetting[K] | null => (o && o[k] !== null ? o[k] : d ? d[k] : null);
  const colorFromOverride = !!o && (o.color_temp_kelvin !== null || o.rgb_color !== null);
  let kelvin = colorFromOverride ? o!.color_temp_kelvin : (d?.color_temp_kelvin ?? null);
  let rgb = colorFromOverride ? o!.rgb_color : (d?.rgb_color ?? null);
  if (rgb && !caps.color) rgb = null;
  if (kelvin !== null && !caps.color_temp) kelvin = null;
  if (kelvin !== null) kelvin = Math.max(caps.min_kelvin ?? 2000, Math.min(caps.max_kelvin ?? 6500, kelvin));
  const on = pick("on") ?? true;
  return { on, brightness: on ? (pick("brightness") ?? 100) : 0, kelvin, rgb };
}

function cubicBezier(x1: number, y1: number, x2: number, y2: number, x: number): number {
  const bx = (t: number) => 3 * x1 * t * (1 - t) ** 2 + 3 * x2 * t * t * (1 - t) + t ** 3;
  const by = (t: number) => 3 * y1 * t * (1 - t) ** 2 + 3 * y2 * t * t * (1 - t) + t ** 3;
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 30; i++) {
    const mid = (lo + hi) / 2;
    if (bx(mid) < x) lo = mid;
    else hi = mid;
  }
  return by((lo + hi) / 2);
}

const PRESETS: Record<EasingPreset, [number, number, number, number]> = {
  linear: [0, 0, 1, 1],
  ease_in: [0.42, 0, 1, 1],
  ease_out: [0, 0, 0.58, 1],
  ease_in_out: [0.42, 0, 0.58, 1],
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function blend(a: Resolved, b: Resolved, t: number, caps: Capabilities): Resolved {
  const brightness = lerp(a.brightness, b.brightness, t);
  // A light that is off takes the other side's colour so it fades in/out in that colour.
  const ca = a.on ? a : b;
  const cb = b.on ? b : a;
  let kelvin: number | null = null;
  let rgb: RGB | null = null;
  if (ca.kelvin !== null && cb.kelvin !== null) kelvin = Math.round(lerp(ca.kelvin, cb.kelvin, t) / 10) * 10;
  else if (ca.rgb && cb.rgb) rgb = ca.rgb.map((v, i) => Math.round(lerp(v, cb.rgb![i], t))) as RGB;
  else if ((ca.rgb || ca.kelvin) && (cb.rgb || cb.kelvin) && caps.color) {
    const ra = ca.rgb ?? kelvinToRgb(ca.kelvin!);
    const rb = cb.rgb ?? kelvinToRgb(cb.kelvin!);
    rgb = ra.map((v, i) => Math.round(lerp(v, rb[i], t))) as RGB;
  } else {
    const src = t < 0.5 ? ca : cb;
    kelvin = src.kelvin;
    rgb = src.rgb;
  }
  return { on: brightness > 0.05, brightness, kelvin, rgb };
}

function toDisplay(r: Resolved): DisplaySetting {
  const base = r.rgb ?? kelvinToRgb(r.kelvin ?? 2700);
  const level = r.on ? Math.pow(r.brightness / 100, 0.55) : 0;
  return {
    on: r.on,
    brightness: r.on ? Math.round(r.brightness * 10) / 10 : null,
    color_temp_kelvin: r.on ? r.kelvin : null,
    rgb_color: r.on ? r.rgb : null,
    display_rgb: base.map((v) => Math.round(v * level)) as RGB,
  };
}

export class EvaluationFailed extends Error {}

export function evaluate(
  group: LightGroup,
  timeline: Timeline,
  date: string,
  stepMinutes: number,
  loc: Location,
  capabilities: (entityId: string) => Capabilities,
): EvaluateResponse {
  for (const kf of timeline.keyframes) {
    if (!group.scenes[kf.scene_id]) throw new EvaluationFailed(`Keyframe uses an unknown Scene`);
    if (kf.kind === "clock" && !kf.clock_time) throw new EvaluationFailed("Clock Keyframe without a time");
    if (kf.kind === "solar" && !kf.sun) throw new EvaluationFailed("Solar Keyframe without a Sun Event");
  }
  const year = Number(date.slice(0, 4));
  const placed = resolveKeyframes(timeline, date, loc);
  const keyframes = placed.map((p) => {
    const span = yearlySpan(p.kf, year, loc) ?? [p.minute, p.minute];
    return {
      keyframe_id: p.kf.id,
      at: formatClock(p.minute),
      pinned: p.pinned,
      span: { earliest: formatClock(span[0]), latest: formatClock(span[1]) },
    };
  });

  const samples: EvaluateResponse["samples"] = [];
  const step = Math.max(1, Math.min(1440, stepMinutes || 5));
  for (let minute = 0; minute < 1440; minute += step) {
    if (!placed.length) {
      samples.push({ minute, lights: {} });
      continue;
    }
    // Same Timeline on the neighbouring days (the real engine uses their weekday Timelines).
    let prev = [...placed].reverse().find((p) => p.minute <= minute);
    let prevMinute = prev?.minute ?? 0;
    if (!prev) {
      prev = placed[placed.length - 1];
      prevMinute = prev.minute - 1440;
    }
    let next = placed.find((p) => p.minute > minute);
    let nextMinute = next?.minute ?? 0;
    if (!next) {
      next = placed[0];
      nextMinute = next.minute + 1440;
    }
    const tr = next.kf.transition;
    let progress: number;
    if (tr.kind === "fade") {
      const start = Math.max(prevMinute, nextMinute - tr.fade_minutes);
      progress = minute < start ? 0 : (minute - start) / Math.max(1, nextMinute - start);
    } else {
      progress = (minute - prevMinute) / Math.max(1, nextMinute - prevMinute);
    }
    const cp = tr.easing.bezier ?? PRESETS[tr.easing.preset] ?? PRESETS.linear;
    const eased = cubicBezier(cp[0], cp[1], cp[2], cp[3], Math.max(0, Math.min(1, progress)));
    const lights: Record<string, DisplaySetting> = {};
    for (const entityId of group.lights) {
      const caps = capabilities(entityId);
      const a = resolveSetting(group, prev.kf.scene_id, entityId, caps);
      const b = resolveSetting(group, next.kf.scene_id, entityId, caps);
      lights[entityId] = toDisplay(blend(a, b, eased, caps));
    }
    samples.push({ minute, lights });
  }
  return { keyframes, samples };
}

// --- validation ----------------------------------------------------------------------------------

const WEEKDAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

function issue(partial: Partial<ValidationIssue> & Pick<ValidationIssue, "code" | "message">): ValidationIssue {
  return {
    severity: "error",
    group_id: null,
    timeline_id: null,
    keyframe_ids: [],
    scene_id: null,
    entity_id: null,
    ...partial,
  };
}

export function validate(
  group: LightGroup,
  otherGroups: LightGroup[],
  loc: Location,
  year: number,
  capabilities: (entityId: string) => Capabilities,
  lightName: (entityId: string) => string,
): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const g = group.id;
  const timelines = Object.values(group.timelines);

  if (!timelines.length) issues.push(issue({ code: "weekday_gap", message: "The Light Group has no Timeline.", group_id: g }));
  const owners = new Map<number, Timeline[]>();
  for (const t of timelines) for (const d of t.weekdays) owners.set(d, [...(owners.get(d) ?? []), t]);
  const gaps = [0, 1, 2, 3, 4, 5, 6].filter((d) => !owners.has(d));
  if (timelines.length && gaps.length) {
    issues.push(
      issue({
        code: "weekday_gap",
        message: `No Timeline is assigned to ${gaps.map((d) => WEEKDAY_NAMES[d]).join(", ")}.`,
        group_id: g,
      }),
    );
  }
  for (const [d, ts] of owners) {
    if (ts.length > 1) {
      issues.push(
        issue({
          code: "weekday_overlap",
          message: `${WEEKDAY_NAMES[d]} is assigned to more than one Timeline (${ts.map((t) => t.name).join(", ")}).`,
          group_id: g,
        }),
      );
    }
  }

  for (const t of timelines) {
    if (!t.keyframes.length) {
      issues.push(issue({ code: "no_keyframes", message: `Timeline “${t.name}” has no keyframes.`, group_id: g, timeline_id: t.id }));
      continue;
    }
    const spans: ([number, number] | null)[] = [];
    t.keyframes.forEach((kf, i) => {
      const where = { group_id: g, timeline_id: t.id, keyframe_ids: [kf.id] };
      if (!group.scenes[kf.scene_id]) {
        issues.push(issue({ ...where, code: "unknown_scene", message: `Keyframe ${i + 1} in “${t.name}” uses a Scene that doesn’t exist.` }));
      }
      let invalid: string | null = null;
      if (kf.kind === "clock" && !kf.clock_time) invalid = "has no time";
      if (kf.kind === "solar") {
        if (!kf.sun) invalid = "has no Sun Event";
        else if (kf.sun.event === "elevation" && (kf.sun.elevation === null || !kf.sun.direction)) invalid = "needs an elevation and direction";
        else if (kf.sun.compression < 0 || kf.sun.compression > 100) invalid = "has a Compression outside 0–100%";
        else if (kf.sun.clamp) {
          const lo = parseClock(kf.sun.clamp.earliest);
          const hi = parseClock(kf.sun.clamp.latest);
          if (lo !== null && hi !== null && lo > hi) invalid = "has a Clamp Window whose earliest time is after its latest";
        }
      }
      if (invalid) issues.push(issue({ ...where, code: "invalid_keyframe", message: `Keyframe ${i + 1} in “${t.name}” ${invalid}.` }));
      spans.push(invalid ? null : yearlySpan(kf, year, loc));
    });
    for (let i = 1; i < t.keyframes.length; i++) {
      const a = spans[i - 1];
      const b = spans[i];
      if (!a || !b) continue;
      const ids = [t.keyframes[i - 1].id, t.keyframes[i].id];
      if (b[1] < a[0]) {
        issues.push(
          issue({
            code: "order",
            message: `Keyframes ${i} and ${i + 1} in “${t.name}” are out of order.`,
            group_id: g,
            timeline_id: t.id,
            keyframe_ids: ids,
          }),
        );
      } else if (b[0] <= a[1]) {
        issues.push(
          issue({
            code: "overlap",
            message: `The Yearly Spans of keyframes ${i} (${formatClock(a[0])}–${formatClock(a[1])}) and ${i + 1} (${formatClock(b[0])}–${formatClock(
              b[1],
            )}) in “${t.name}” overlap. Reduce Compression or add a Clamp Window.`,
            group_id: g,
            timeline_id: t.id,
            keyframe_ids: ids,
          }),
        );
      }
    }
  }

  for (const scene of Object.values(group.scenes)) {
    for (const [entityId, s] of Object.entries(scene.lights)) {
      if (!group.lights.includes(entityId)) continue;
      const caps = capabilities(entityId);
      const what = s.rgb_color && !caps.color ? "a colour" : s.color_temp_kelvin !== null && !caps.color_temp ? "a colour temperature" : null;
      if (what) {
        issues.push(
          issue({
            code: "unsupported_setting",
            severity: "warning",
            message: `Scene “${scene.name}” gives ${lightName(entityId)} ${what}, which it doesn’t support; it will be ignored.`,
            group_id: g,
            scene_id: scene.id,
            entity_id: entityId,
          }),
        );
      }
    }
  }

  for (const entityId of group.lights) {
    const other = otherGroups.find((o) => o.id !== g && o.lights.includes(entityId));
    if (other) {
      issues.push(
        issue({
          code: "light_in_two_groups",
          message: `${lightName(entityId)} is already in Light Group “${other.name}”.`,
          group_id: g,
          entity_id: entityId,
        }),
      );
    }
  }
  return issues;
}
