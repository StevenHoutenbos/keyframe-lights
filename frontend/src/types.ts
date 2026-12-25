/**
 * Wire types mirroring the `to_dict` shapes in
 * custom_components/keyframe_lights/engine/model.py, plus the WebSocket
 * responses described in docs/plan.md ▸ "WebSocket contract".
 *
 * Times of day are local "HH:MM" strings; dates are "YYYY-MM-DD".
 */

export type HoldPolicy = "enforce" | "hold_light" | "hold_group";
export type BoostColor = "timeline" | "neutral_white";
export type TransitionKind = "blend" | "fade";
export type KeyframeKind = "clock" | "solar";
export type SunEventKind = "dawn" | "sunrise" | "noon" | "sunset" | "dusk" | "elevation";
export type Direction = "rising" | "setting";
export type EasingPreset = "linear" | "ease_in" | "ease_out" | "ease_in_out";

export type RGB = [number, number, number];
export type Bezier = [number, number, number, number];

/** "HH:MM", local time of the Home Assistant instance. */
export type ClockTime = string;

/** Values a Scene gives one light. `null` means "inherit from the Scene Default". */
export interface LightSetting {
  on: boolean | null;
  /** HA brightness percentage, 0-100. */
  brightness: number | null;
  color_temp_kelvin: number | null;
  rgb_color: RGB | null;
}

export interface Scene {
  id: string;
  name: string;
  /** The Scene Default. */
  default: LightSetting | null;
  /** entity_id -> Light Setting override. */
  lights: Record<string, LightSetting>;
}

export interface EasingCurve {
  preset: EasingPreset;
  /** Custom control points (x1, y1, x2, y2); win over the preset when set. */
  bezier: Bezier | null;
}

export interface Transition {
  kind: TransitionKind;
  fade_minutes: number;
  easing: EasingCurve;
}

export interface ClampWindow {
  earliest: ClockTime | null;
  latest: ClockTime | null;
}

export interface SunSpec {
  event: SunEventKind;
  elevation: number | null;
  direction: Direction | null;
  offset_minutes: number;
  /** Compression, 0-100 %. */
  compression: number;
  clamp: ClampWindow | null;
}

export interface Keyframe {
  id: string;
  scene_id: string;
  kind: KeyframeKind;
  clock_time: ClockTime | null;
  sun: SunSpec | null;
  transition: Transition;
  auto_on: boolean;
  reset_dimmer: boolean;
}

export interface Timeline {
  id: string;
  name: string;
  /** 0 = Monday ... 6 = Sunday. */
  weekdays: number[];
  keyframes: Keyframe[];
}

export interface LightOptions {
  small_steps: boolean;
}

export interface LightGroup {
  id: string;
  name: string;
  lights: string[];
  hold_policy: HoldPolicy;
  /** Minutes after which a Manual Hold releases by itself: 0 = never, else 1 to 1440 (#62). */
  hold_release_minutes: number;
  boost_color: BoostColor;
  update_interval_s: number;
  scenes: Record<string, Scene>;
  timelines: Record<string, Timeline>;
  dimmer_responses: Record<string, [number, number][]>;
  light_options: Record<string, LightOptions>;
}

export interface Config {
  version: number;
  groups: Record<string, LightGroup>;
}

export interface Location {
  latitude: number;
  longitude: number;
  elevation_m: number;
  time_zone: string;
}

export interface Capabilities {
  brightness: boolean;
  color_temp: boolean;
  color: boolean;
  min_kelvin: number | null;
  max_kelvin: number | null;
}

export type IssueCode =
  | "overlap"
  | "order"
  | "unknown_scene"
  | "no_keyframes"
  | "weekday_gap"
  | "weekday_overlap"
  | "light_in_two_groups"
  | "invalid_keyframe"
  | "unsupported_setting";

export interface ValidationIssue {
  code: IssueCode | string;
  message: string;
  severity: "error" | "warning" | string;
  group_id: string | null;
  timeline_id: string | null;
  keyframe_ids: string[];
  scene_id: string | null;
  entity_id: string | null;
}

// --- WebSocket responses ----------------------------------------------------

export interface ConfigResponse {
  config: Config;
  location: Location;
}

export interface LightInfo {
  entity_id: string;
  name: string;
  capabilities: Capabilities;
  group_id: string | null;
  state: "on" | "off" | "unavailable" | string;
}

export interface LightsResponse {
  lights: LightInfo[];
}

export interface IssuesResponse {
  issues: ValidationIssue[];
}

export interface SaveResponse {
  saved: boolean;
  issues: ValidationIssue[];
}

export interface ResolvedKeyframeInfo {
  keyframe_id: string;
  at: ClockTime;
  pinned: boolean;
  /** Yearly Span. */
  span: { earliest: ClockTime; latest: ClockTime };
}

export interface DisplaySetting extends LightSetting {
  display_rgb: RGB;
}

export interface EvaluateSample {
  /** Minutes after local midnight. */
  minute: number;
  lights: Record<string, DisplaySetting>;
}

export interface EvaluateResponse {
  keyframes: ResolvedKeyframeInfo[];
  samples: EvaluateSample[];
}

export interface CaptureResponse {
  lights: Record<string, LightSetting>;
}

export type ManualChangeSource = "user" | "automation" | "script" | "service" | "device";

/**
 * One Manual Change as the runtime recorded it: which light, when, what the
 * Timeline expected versus what was observed, and where the change came from
 * (resolved from the Home Assistant Context).
 */
export interface ManualChangeRecord {
  entity_id: string;
  light_name: string;
  /** ISO 8601 timestamp. */
  at: string;
  /** The Hold Policy that handled it. */
  policy: HoldPolicy;
  source: ManualChangeSource | string;
  /** Person, automation, script or device name, if known. */
  source_name: string | null;
  /** automation.* / script.* / person.* entity, if known. */
  source_entity_id: string | null;
  /** "light.turn_on" etc., for service calls. */
  service: string | null;
  context_id: string;
  expected: LightSetting;
  observed: LightSetting;
  /** A command of ours was still in flight when the change was seen. */
  in_flight: boolean;
  /** One readable sentence. */
  summary: string;
}

/** runtime.status() value for one Light Group. */
export interface GroupStatus {
  is_on: boolean;
  paused: boolean;
  dimmer_position: number;
  displayed_brightness: number | null;
  manual_hold: { group: boolean; lights: string[] };
  active_timeline_id: string | null;
  /** The Timeline selected as the Active Timeline until cleared; null or missing = Automatic (weekday assignment). */
  selected_timeline_id?: string | null;
  previous_keyframe_id: string | null;
  next_keyframe_id: string | null;
  previewing: boolean;
  /** The Manual Change that put the group on Manual Hold (Hold Group). Missing on older backends. */
  hold_cause?: ManualChangeRecord | null;
  /** entity_id -> the Manual Change that put that light on Manual Hold (Hold Light). */
  held_light_causes?: Record<string, ManualChangeRecord>;
  /** The last Manual Changes (any Hold Policy, Enforce included), newest first. */
  manual_changes?: ManualChangeRecord[];
  /** When each Manual Hold releases by itself (ISO 8601), null where it never does. Missing on older backends. */
  hold_release_at?: { group: string | null; lights: Record<string, string | null> };
}

export type StatusMap = Record<string, GroupStatus>;

export interface StatusEvent {
  status: StatusMap;
}

/** One event of a `preview/play` subscription. */
export type PlayEvent =
  | {
      /** Simulated wall-clock minute after local midnight (0-1440). */
      minute: number;
      /** 0 on the played date, 1 after midnight into the next day. */
      day_offset: 0 | 1;
      done: false;
    }
  | { done: true };

// --- The parts of Home Assistant's `hass` object the panel uses -------------

export type Unsubscribe = () => Promise<void> | void;

export interface HassConnection {
  sendMessagePromise<T>(message: Record<string, unknown>): Promise<T>;
  subscribeMessage<T>(callback: (event: T) => void, message: Record<string, unknown>): Promise<Unsubscribe>;
}

export interface HomeAssistant {
  connection: HassConnection;
  language?: string;
  locale?: { language?: string; time_format?: string };
  themes?: { darkMode?: boolean };
  config?: { time_zone?: string };
  areas?: Record<string, { area_id: string; name: string }>;
  devices?: Record<string, { area_id?: string | null }>;
  entities?: Record<string, { entity_id: string; area_id?: string | null; device_id?: string | null }>;
}

export interface PanelRoute {
  prefix: string;
  path: string;
}

export interface PanelInfo {
  component_name?: string;
  url_path?: string;
  title?: string | null;
  config?: Record<string, unknown> | null;
}
