/**
 * The Timeline engine, in the browser: what the panel draws while you drag, before Home Assistant has answered.
 * The Python engine (`custom_components/keyframe_lights/engine`) is the reference; the store replaces these
 * results with its `evaluate` response as soon as that arrives. See docs/adr/0003.
 */

import type {
  Capabilities,
  DisplaySetting,
  EasingPreset,
  EvaluateResponse,
  Keyframe,
  LightGroup,
  Location,
  RGB,
  SunSpec,
  Timeline,
} from "./types";
import { blendRgb, brightnessToPerceptual, displayRgb, kelvinToRgb, lerp, perceptualToBrightness, rgbToKelvin } from "./color";
import { formatClock, parseClock } from "./util";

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

export interface Placed {
  kf: Keyframe;
  minute: number;
  pinned: boolean;
}

/**
 * Times of a Timeline's keyframes on a day. Pinning: a Solar Keyframe that would cross a neighbour is held one
 * minute next to it; Clock Keyframes never move, and midnight is a neighbour on both ends.
 */
export function resolveKeyframes(timeline: Timeline, date: string, loc: Location): Placed[] {
  const placed: Placed[] = [];
  for (const kf of timeline.keyframes) {
    const minute = kf.kind === "clock" ? parseClock(kf.clock_time) : kf.sun ? solarTime(kf.sun, date, loc) : null;
    if (minute !== null) placed.push({ kf, minute, pinned: false });
  }
  const upper: number[] = [];
  let bound = 1440;
  for (let i = placed.length - 1; i >= 0; i--) {
    bound = placed[i].kf.kind === "clock" ? placed[i].minute : bound - 1;
    upper[i] = bound;
  }
  let previous = -1;
  placed.forEach((p, i) => {
    if (p.kf.kind === "solar") {
      const held = Math.min(Math.max(p.minute, previous + 1), upper[i]);
      p.pinned = Math.abs(held - p.minute) > 1e-6;
      p.minute = held;
    }
    previous = p.minute;
  });
  return placed;
}

// --- scenes & blending ------------------------------------------------------------------------

interface Resolved {
  on: boolean;
  brightness: number;
  kelvin: number | null;
  rgb: RGB | null;
}

/** What the light can show of a colour. */
function limit(r: Resolved, caps: Capabilities): Resolved {
  let { kelvin, rgb } = r;
  const fit = (k: number) => Math.round(Math.min(Math.max(k, caps.min_kelvin ?? -Infinity), caps.max_kelvin ?? Infinity));
  if (!caps.brightness || !(caps.color || caps.color_temp)) kelvin = rgb = null;
  else if (rgb && !caps.color) [kelvin, rgb] = [fit(rgbToKelvin(rgb)), null];
  else if (kelvin !== null && !caps.color_temp) [kelvin, rgb] = [null, kelvinToRgb(kelvin)];
  else if (kelvin !== null) kelvin = fit(kelvin);
  return { on: r.on, brightness: !caps.brightness && r.on ? 100 : r.brightness, kelvin, rgb };
}

function resolveSetting(group: LightGroup, sceneId: string, entityId: string, caps: Capabilities): Resolved {
  const scene = group.scenes[sceneId];
  const own = scene.lights[entityId];
  const colour = own && (own.color_temp_kelvin !== null || own.rgb_color !== null) ? own : scene.default;
  const brightness = Math.min(Math.max(own?.brightness ?? scene.default?.brightness ?? 100, 0), 100);
  const on = (own?.on ?? scene.default?.on) !== false && brightness > 0;
  return limit({ on, brightness: on ? brightness : 0, kelvin: colour?.color_temp_kelvin ?? null, rgb: colour?.rgb_color ?? null }, caps);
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

/** A light at or below this brightness is off. */
const OFF_THRESHOLD = 0.05;

function blend(a: Resolved, b: Resolved, t: number, caps: Capabilities): Resolved {
  const brightness = perceptualToBrightness(lerp(brightnessToPerceptual(a.brightness), brightnessToPerceptual(b.brightness), t));
  const on = brightness > OFF_THRESHOLD;
  // A side that is off or has no colour borrows the other side's.
  const has = (r: Resolved) => r.on && (r.kelvin !== null || r.rgb !== null);
  const ca = has(a) ? a : b;
  const cb = has(b) ? b : a;
  let kelvin: number | null = null;
  let rgb: RGB | null = null;
  if (has(ca) && has(cb)) {
    if (!ca.rgb && !cb.rgb) kelvin = Math.round(1e6 / lerp(1e6 / ca.kelvin!, 1e6 / cb.kelvin!, t));
    else rgb = blendRgb(ca.rgb ?? kelvinToRgb(ca.kelvin!), cb.rgb ?? kelvinToRgb(cb.kelvin!), t);
  }
  return limit({ on, brightness: on ? brightness : 0, kelvin, rgb }, caps);
}

function toDisplay(r: Resolved): DisplaySetting {
  return {
    on: r.on,
    brightness: r.brightness,
    color_temp_kelvin: r.kelvin,
    rgb_color: r.rgb,
    display_rgb: displayRgb(r.on, r.brightness, r.kelvin, r.rgb),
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
      at: formatClock(Math.floor(p.minute + 1e-6)),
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
      progress = minute < start ? 0 : (minute - start) / (nextMinute - start || 1);
    } else {
      progress = (minute - prevMinute) / (nextMinute - prevMinute || 1);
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
