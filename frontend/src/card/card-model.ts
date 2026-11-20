/**
 * What the Keyframe Lights card shows, worked out from Home Assistant's states.
 * Framework-free so it can be unit-tested; the card element only renders it.
 */

export interface CardConfig {
  type: string;
  /** The Group Light (`light.<group>`). */
  entity: string;
  /** Replaces the Light Group's name. */
  name?: string;
  /** The group's Timeline selection `select`; found through the device registry when omitted. */
  timeline_entity?: string;
}

export interface EntityState {
  entity_id: string;
  state: string;
  attributes: Record<string, unknown>;
}

export interface EntityRegistryEntry {
  entity_id: string;
  device_id?: string | null;
  platform?: string;
  translation_key?: string | null;
}

export interface CardHass {
  states: Record<string, EntityState | undefined>;
  entities?: Record<string, EntityRegistryEntry | undefined>;
  language?: string;
  locale?: { language?: string; time_format?: string };
  config?: { time_zone?: string };
  callService(domain: string, service: string, data?: Record<string, unknown>): Promise<unknown> | void;
}

export type Tone = "muted" | "hold";
export interface StatusPart {
  text: string;
  tone: Tone;
  /** Long text that is cut with an ellipsis on one line, so the part after it stays visible. */
  truncate?: boolean;
}

export interface OverrideView {
  scene: string;
  /** "12 min left", or "< 1 min left" in the last minute. */
  timeLeft: string;
  endingSoon: boolean;
}

export interface TimelineView {
  entityId: string;
  /** The Timeline running now. */
  label: string;
  /** A Timeline is selected, i.e. not Automatic. */
  selected: boolean;
  options: string[];
  current: string;
}

export interface CardView {
  name: string;
  available: boolean;
  on: boolean;
  /** Brightness shown, 1–100. */
  percent: number;
  /** Away from the keyframes: on Manual Hold, the Dimmer Level is off neutral, or a Scene Override runs. What the End or Reset button ends. */
  away: boolean;
  /** A Scene Override is running: the button ends it (with restore) instead of Reset. */
  override: OverrideView | null;
  status: StatusPart[];
  /** Full description of the Manual Change behind a hold, for the tooltip. */
  holdDetail?: string;
  timeline: TimelineView | null;
}

const AUTOMATIC = "Automatic";
const NEUTRAL_EPSILON = 0.01;
const MINUTE_MS = 60_000;

/** Time left until `iso`: "12 min", rounded up; "< 1 min" in the last minute and once it has passed. Null for a broken timestamp. */
export function minutesLeft(iso: string, now: number): string | null {
  const remaining = Date.parse(iso) - now;
  if (Number.isNaN(remaining)) return null;
  if (remaining < MINUTE_MS) return "< 1 min";
  return `${Math.ceil(remaining / MINUTE_MS)} min`;
}

/** The running Scene Override, or null when none runs (no Scene, no end time, or the end time has passed). */
export function overrideView(attrs: Record<string, unknown>, now: number): OverrideView | null {
  const scene = text(attrs.scene_override);
  const until = text(attrs.scene_override_until);
  if (!scene || !until) return null;
  const remaining = Date.parse(until) - now;
  if (Number.isNaN(remaining) || remaining <= 0) return null;
  return { scene, timeLeft: `${minutesLeft(until, now)} left`, endingSoon: remaining < MINUTE_MS };
}

/** The Light Group's Timeline selection entity: the configured one, else the `select` on the same device. */
export function findTimelineEntity(hass: CardHass, config: CardConfig): string | undefined {
  if (config.timeline_entity) return config.timeline_entity;
  const device = hass.entities?.[config.entity]?.device_id;
  if (device && hass.entities) {
    const found = Object.values(hass.entities).find(
      (e) =>
        e?.device_id === device &&
        e.platform === "keyframe_lights" &&
        e.entity_id.startsWith("select.") &&
        (e.translation_key === undefined || e.translation_key === "timeline_selection"),
    );
    if (found) return found.entity_id;
  }
  const guess = `select.${config.entity.split(".")[1]}_timeline_selection`;
  return hass.states[guess] ? guess : undefined;
}

export function formatTime(iso: string, hass: Pick<CardHass, "language" | "locale" | "config">): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const format = hass.locale?.time_format;
  const hour12 = format === "12" ? true : format === "24" ? false : undefined;
  return new Intl.DateTimeFormat(hass.locale?.language ?? hass.language, {
    hour: hour12 === false ? "2-digit" : "numeric", // 00:00, not 0:00
    minute: "2-digit",
    timeZone: hass.config?.time_zone,
    hour12,
  }).format(date);
}

const text = (value: unknown): string | undefined => (typeof value === "string" && value ? value : undefined);

function heldBy(source: string | undefined, sourceName: string | undefined): string {
  switch (source) {
    case "user":
      return `Held by ${sourceName ?? "a user"}`;
    case "automation":
      return "Held by automation";
    case "script":
      return "Held by script";
    case "service":
      return "Held by service call";
    default:
      return "Held by device";
  }
}

export function cardView(hass: CardHass, config: CardConfig, now: number = Date.now()): CardView | null {
  const light = hass.states[config.entity];
  if (!light) return null;
  const attrs = light.attributes;
  const name = config.name ?? text(attrs.friendly_name) ?? config.entity;
  const available = light.state !== "unavailable" && light.state !== "unknown";
  const on = light.state === "on";
  const brightness = typeof attrs.brightness === "number" ? attrs.brightness : null;
  const percent = on && brightness !== null ? Math.max(1, Math.min(100, Math.round((brightness / 255) * 100))) : 0;

  const dimmer = typeof attrs.dimmer_position === "number" ? attrs.dimmer_position : 0;
  const heldLights = Array.isArray(attrs.held_lights) ? attrs.held_lights.length : 0;
  const held = attrs.manual_hold === true || heldLights > 0;
  const dimmed = Math.abs(dimmer) > NEUTRAL_EPSILON;
  const override = available && on ? overrideView(attrs, now) : null;
  const away = on && (held || dimmed || override !== null);

  const status: StatusPart[] = [];
  if (!available) {
    status.push({ text: "Unavailable", tone: "muted" });
  } else if (!on) {
    status.push({ text: "Off", tone: "muted" });
  } else {
    status.push({ text: `${percent}%`, tone: "muted" });
    if (override) {
      // Wins over a Manual Hold or a dimmed Dimmer Level: the Scene Override is what the group is doing now.
      status.push({ text: override.scene, tone: "hold", truncate: true }, { text: override.timeLeft, tone: "hold" });
    } else if (held) {
      const by = heldBy(text(attrs.manual_hold_source), text(attrs.manual_hold_source_name));
      // A hold that releases by itself says when (#62); otherwise, when it started.
      const back = minutesLeft(text(attrs.manual_hold_until) ?? "", now);
      const at = text(attrs.manual_hold_at);
      if (back) status.push({ text: `${by} · back in ${back}`, tone: "hold" });
      else status.push({ text: at ? `${by} · ${formatTime(at, hass)}` : by, tone: "hold" });
    } else if (dimmed) {
      status.push({ text: dimmer < 0 ? "Dimmed" : "Boosted", tone: "hold" });
    } else if (attrs.paused === true) {
      status.push({ text: "Timeline paused", tone: "muted" });
    } else {
      const next = text(attrs.next_keyframe_at);
      if (next) {
        const scene = text(attrs.next_keyframe_scene);
        status.push({ text: `Next ${formatTime(next, hass)}${scene ? ` ${scene}` : ""}`, tone: "muted" });
      }
    }
  }

  const selectId = findTimelineEntity(hass, config);
  const select = selectId ? hass.states[selectId] : undefined;
  const options = Array.isArray(select?.attributes.options) ? (select.attributes.options as string[]) : [];
  const timeline: TimelineView | null =
    select && selectId && options.length > 0
      ? {
          entityId: selectId,
          label: text(attrs.active_timeline_name) ?? (select.state !== AUTOMATIC ? select.state : "Timeline"),
          selected: select.state !== AUTOMATIC && options.includes(select.state),
          options,
          current: select.state,
        }
      : null;

  return {
    name,
    available,
    on,
    percent,
    away,
    override,
    status,
    holdDetail: held && !override ? text(attrs.manual_hold_cause) : undefined,
    timeline,
  };
}

/** The brightness for a slider position, as a percentage of its track. */
export function percentAt(clientX: number, left: number, width: number): number {
  if (width <= 0) return 1;
  return Math.max(1, Math.min(100, Math.round(((clientX - left) / width) * 100)));
}
