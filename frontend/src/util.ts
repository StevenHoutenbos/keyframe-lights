import type {
  Capabilities,
  EasingPreset,
  HoldPolicy,
  Keyframe,
  LightGroup,
  LightInfo,
  LightSetting,
  RGB,
  SunEventKind,
  ValidationIssue,
} from "./types";

// --- ids & immutable updates -------------------------------------------------

/** Short random id (10 base-36 chars, always starts with a letter). */
export function newId(): string {
  const bytes = new Uint8Array(10);
  (globalThis.crypto ?? window.crypto).getRandomValues(bytes);
  const alphabet = "abcdefghijklmnopqrstuvwxyz0123456789";
  let out = alphabet[bytes[0] % 26];
  for (let i = 1; i < bytes.length; i++) out += alphabet[bytes[i] % alphabet.length];
  return out;
}

export const clone = <T>(value: T): T => structuredClone(value);

/** Deep-copy `value`, let `fn` mutate the copy, return it. */
export function produce<T>(value: T, fn: (draft: T) => void): T {
  const copy = clone(value);
  fn(copy);
  return copy;
}

export function debounce<A extends unknown[]>(fn: (...args: A) => void, ms: number) {
  let handle: number | undefined;
  const wrapped = (...args: A) => {
    window.clearTimeout(handle);
    handle = window.setTimeout(() => fn(...args), ms);
  };
  wrapped.cancel = () => window.clearTimeout(handle);
  return wrapped;
}

export function fire<T>(el: EventTarget, type: string, detail?: T) {
  el.dispatchEvent(new CustomEvent(type, { detail, bubbles: true, composed: true }));
}

// --- clock time ----------------------------------------------------------------

export const MINUTES_PER_DAY = 1440;

export function parseClock(value: string | null | undefined): number | null {
  if (!value) return null;
  const m = /^(\d{1,2}):(\d{2})/.exec(value);
  if (!m) return null;
  return Number(m[1]) * 60 + Number(m[2]);
}

export function formatClock(minutes: number): string {
  const m = ((Math.round(minutes) % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
}

export function formatOffset(minutes: number): string {
  if (!minutes) return "";
  const sign = minutes > 0 ? "+" : "−";
  const abs = Math.abs(Math.round(minutes));
  const h = Math.floor(abs / 60);
  const m = abs % 60;
  return ` ${sign} ${h ? `${h} h` : ""}${h && m ? " " : ""}${m ? `${m} min` : ""}`;
}

// --- dates in the Home Assistant time zone ---------------------------------------

/** Today's date ("YYYY-MM-DD") and minute of day in `timeZone`. */
export function nowInZone(timeZone: string | undefined): { date: string; minute: number } {
  const now = new Date();
  try {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).formatToParts(now);
    const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "00";
    return {
      date: `${get("year")}-${get("month")}-${get("day")}`,
      minute: Number(get("hour")) * 60 + Number(get("minute")),
    };
  } catch {
    const pad = (n: number) => String(n).padStart(2, "0");
    return {
      date: `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`,
      minute: now.getHours() * 60 + now.getMinutes(),
    };
  }
}

const pad2 = (n: number) => String(n).padStart(2, "0");

export function dateFromDayOfYear(year: number, day: number): string {
  const d = new Date(Date.UTC(year, 0, day));
  return `${d.getUTCFullYear()}-${pad2(d.getUTCMonth() + 1)}-${pad2(d.getUTCDate())}`;
}

export function dayOfYear(date: string): number {
  const [y, m, d] = date.split("-").map(Number);
  return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(y, 0, 1)) / 86400000) + 1;
}

export function daysInYear(year: number): number {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0 ? 366 : 365;
}

/** 0 = Monday ... 6 = Sunday, matching Timeline.weekdays. */
export function weekdayOf(date: string): number {
  const [y, m, d] = date.split("-").map(Number);
  return (new Date(Date.UTC(y, m - 1, d)).getUTCDay() + 6) % 7;
}

export function formatDate(date: string, language?: string): string {
  const [y, m, d] = date.split("-").map(Number);
  try {
    return new Intl.DateTimeFormat(language || undefined, {
      weekday: "short",
      day: "numeric",
      month: "short",
      timeZone: "UTC",
    }).format(new Date(Date.UTC(y, m - 1, d)));
  } catch {
    return date;
  }
}

export const WEEKDAYS_SHORT = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
export const WEEKDAYS_LONG = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

// --- labels ----------------------------------------------------------------------

/** Manual Hold release minutes: 0 means never, else 1 to 1440 (#62). */
export const HOLD_RELEASE_MIN_MINUTES = 0;
export const HOLD_RELEASE_MAX_MINUTES = 1440;

/** The whole number of minutes typed for a Manual Hold release, or null when it is not 0 to 1440. */
export function parseHoldMinutes(raw: string): number | null {
  const value = raw.trim();
  if (!/^\d+$/.test(value)) return null;
  const minutes = Number(value);
  return minutes <= HOLD_RELEASE_MAX_MINUTES ? minutes : null;
}

export const HOLD_POLICY_LABELS: Record<HoldPolicy, { label: string; help: string }> = {
  enforce: { label: "Enforce", help: "Put the light back on the Timeline after a Manual Change." },
  hold_light: { label: "Hold Light", help: "Put only the changed light on Manual Hold." },
  hold_group: { label: "Hold Group", help: "Put the whole Light Group on Manual Hold." },
};

export const SUN_EVENT_LABELS: Record<SunEventKind, string> = {
  dawn: "Dawn",
  sunrise: "Sunrise",
  noon: "Solar noon",
  sunset: "Sunset",
  dusk: "Dusk",
  elevation: "Sun elevation",
};

export const EASING_LABELS: Record<EasingPreset, string> = {
  linear: "Linear",
  ease_in: "Ease in",
  ease_out: "Ease out",
  ease_in_out: "Ease in-out",
};

// --- colour ----------------------------------------------------------------------

export function rgbToHex([r, g, b]: RGB): string {
  return `#${[r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("")}`;
}

export function hexToRgb(hex: string): RGB {
  const m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex.trim());
  if (!m) return [255, 255, 255];
  return [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)];
}

/** Approximate sRGB of a black-body colour temperature (Tanner Helland). */
export function kelvinToRgb(kelvin: number): RGB {
  const t = Math.max(1000, Math.min(40000, kelvin)) / 100;
  let r: number;
  let g: number;
  let b: number;
  if (t <= 66) {
    r = 255;
    g = 99.4708025861 * Math.log(t) - 161.1195681661;
    b = t <= 19 ? 0 : 138.5177312231 * Math.log(t - 10) - 305.0447927307;
  } else {
    r = 329.698727446 * Math.pow(t - 60, -0.1332047592);
    g = 288.1221695283 * Math.pow(t - 60, -0.0755148492);
    b = 255;
  }
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return [c(r), c(g), c(b)];
}

export const cssRgb = (rgb: RGB) => `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;

// --- scenes & capabilities ---------------------------------------------------------

export const NO_CAPABILITIES: Capabilities = {
  brightness: true,
  color_temp: false,
  color: false,
  min_kelvin: null,
  max_kelvin: null,
};

export const DEFAULT_MIN_KELVIN = 2000;
export const DEFAULT_MAX_KELVIN = 6500;

export function emptySetting(): LightSetting {
  return { on: null, brightness: null, color_temp_kelvin: null, rgb_color: null };
}

export function capabilitiesFor(entityId: string, lights: LightInfo[]): Capabilities {
  return lights.find((l) => l.entity_id === entityId)?.capabilities ?? NO_CAPABILITIES;
}

/** What a Scene Default may set: anything at least one member light supports. */
export function unionCapabilities(caps: Capabilities[]): Capabilities {
  if (!caps.length) {
    return { brightness: true, color_temp: true, color: true, min_kelvin: DEFAULT_MIN_KELVIN, max_kelvin: DEFAULT_MAX_KELVIN };
  }
  const ct = caps.filter((c) => c.color_temp);
  const mins = ct.map((c) => c.min_kelvin ?? DEFAULT_MIN_KELVIN);
  const maxs = ct.map((c) => c.max_kelvin ?? DEFAULT_MAX_KELVIN);
  return {
    brightness: caps.some((c) => c.brightness),
    color_temp: ct.length > 0,
    color: caps.some((c) => c.color),
    min_kelvin: ct.length ? Math.min(...mins) : null,
    max_kelvin: ct.length ? Math.max(...maxs) : null,
  };
}

/** Scene Default merged with a light's override (approximation of engine.scene, for previews). */
export function mergeSetting(base: LightSetting | null, override: LightSetting | null | undefined): LightSetting {
  const b = base ?? emptySetting();
  if (!override) return { ...b };
  const colorOverridden = override.color_temp_kelvin !== null || override.rgb_color !== null;
  return {
    on: override.on ?? b.on,
    brightness: override.brightness ?? b.brightness,
    color_temp_kelvin: colorOverridden ? override.color_temp_kelvin : b.color_temp_kelvin,
    rgb_color: colorOverridden ? override.rgb_color : b.rgb_color,
  };
}

/** Drop the parts of a Light Setting a light can't show (for previews and summaries). */
export function limitToCapabilities(setting: LightSetting, caps: Capabilities): LightSetting {
  return {
    ...setting,
    brightness: caps.brightness ? setting.brightness : null,
    color_temp_kelvin: caps.color_temp ? setting.color_temp_kelvin : null,
    rgb_color: caps.color ? setting.rgb_color : null,
  };
}

/** A swatch colour for a (possibly partial) Light Setting. */
export function previewRgb(setting: LightSetting, caps?: Capabilities): RGB | null {
  if (setting.on === false || setting.brightness === 0) return null;
  let rgb: RGB = [255, 244, 229];
  if (setting.rgb_color && (!caps || caps.color)) rgb = setting.rgb_color;
  else if (setting.color_temp_kelvin && (!caps || caps.color_temp)) rgb = kelvinToRgb(setting.color_temp_kelvin);
  const level = 0.25 + 0.75 * ((setting.brightness ?? 100) / 100);
  return rgb.map((v) => Math.round(v * level)) as RGB;
}

export function describeSetting(setting: LightSetting): string {
  if (setting.on === false) return "Off";
  const parts: string[] = [];
  if (setting.brightness !== null) parts.push(`${Math.round(setting.brightness)}%`);
  if (setting.color_temp_kelvin !== null) parts.push(`${setting.color_temp_kelvin} K`);
  if (setting.rgb_color) parts.push(rgbToHex(setting.rgb_color));
  return parts.length ? parts.join(" · ") : setting.on === true ? "On" : "—";
}

// --- keyframes ---------------------------------------------------------------------------

/** Where a keyframe is anchored: "07:00" or "Sunset − 30 min". */
export function keyframeAnchorLabel(kf: Keyframe): string {
  if (kf.kind === "clock") return kf.clock_time ?? "--:--";
  const sun = kf.sun;
  if (!sun) return "Sun Event";
  let label = SUN_EVENT_LABELS[sun.event] ?? sun.event;
  if (sun.event === "elevation") {
    label = `Sun at ${sun.elevation ?? 0}° ${sun.direction === "setting" ? "setting" : "rising"}`;
  }
  return label + formatOffset(sun.offset_minutes);
}

export function findKeyframe(group: LightGroup, keyframeId: string | null | undefined) {
  if (!keyframeId) return null;
  for (const timeline of Object.values(group.timelines)) {
    const keyframe = timeline.keyframes.find((k) => k.id === keyframeId);
    if (keyframe) return { timeline, keyframe };
  }
  return null;
}

export function sceneName(group: LightGroup, sceneId: string | null | undefined): string {
  return (sceneId && group.scenes[sceneId]?.name) || "Unknown Scene";
}

// --- validation ------------------------------------------------------------------------

export const isError = (issue: ValidationIssue) => issue.severity === "error";
export const hasErrors = (issues: ValidationIssue[]) => issues.some(isError);

// --- elements & panel-wide requests ------------------------------------------------------

/** customElements.define that tolerates the bundle being loaded twice. */
export function define(name: string, ctor: CustomElementConstructor) {
  if (!customElements.get(name)) customElements.define(name, ctor);
}

export interface ConfirmOptions {
  heading: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
}

export interface ConfirmRequest extends ConfirmOptions {
  resolve: (ok: boolean) => void;
}

/** Ask the panel root to show its in-panel confirm dialog (no browser dialogs). */
export function askConfirm(el: EventTarget, options: ConfirmOptions): Promise<boolean> {
  return new Promise((resolve) => fire<ConfirmRequest>(el, "kl-confirm", { ...options, resolve }));
}

export interface ToastDetail {
  message: string;
  kind: "info" | "error";
}

export function toast(el: EventTarget, message: string, kind: ToastDetail["kind"] = "info") {
  fire<ToastDetail>(el, "kl-toast", { message, kind });
}
