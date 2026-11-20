import type { Capabilities, Config, Keyframe, LightGroup, LightInfo, LightSetting, Location, ManualChangeRecord, Scene, SunSpec } from "../src/types";

export const LOCATION: Location = {
  latitude: 52.3676,
  longitude: 4.9041,
  elevation_m: 0,
  time_zone: "Europe/Amsterdam",
};

const caps = (p: Partial<Capabilities>): Capabilities => ({
  brightness: true,
  color_temp: false,
  color: false,
  min_kelvin: null,
  max_kelvin: null,
  ...p,
});

export type MockLight = Omit<LightInfo, "group_id">;

/** Hue-style white ambiance: 2202-6535 K. */
const hueWhite = caps({ color_temp: true, min_kelvin: 2202, max_kelvin: 6535 });

export const LIGHTS: MockLight[] = [
  { entity_id: "light.bedroom_ceiling", name: "Bedroom ceiling", state: "off", capabilities: caps({ color_temp: true, min_kelvin: 2000, max_kelvin: 6500 }) },
  { entity_id: "light.bedroom_bedside", name: "Bedside lamp", state: "off", capabilities: caps({ color_temp: true, color: true, min_kelvin: 2000, max_kelvin: 6500 }) },
  { entity_id: "light.bathroom_ceiling", name: "Bathroom ceiling", state: "on", capabilities: hueWhite },
  { entity_id: "light.bathroom_mirror", name: "Mirror light", state: "on", capabilities: hueWhite },
  { entity_id: "light.dining_pendant_1", name: "Dining pendant 1", state: "on", capabilities: hueWhite },
  { entity_id: "light.dining_pendant_2", name: "Dining pendant 2", state: "on", capabilities: hueWhite },
  { entity_id: "light.dining_pendant_3", name: "Dining pendant 3", state: "on", capabilities: hueWhite },
  { entity_id: "light.dining_spots", name: "Dining spots", state: "on", capabilities: caps({ color_temp: true, min_kelvin: 2700, max_kelvin: 5000 }) },
  { entity_id: "light.dining_cabinet", name: "Cabinet light", state: "on", capabilities: caps({ color_temp: true, color: true, min_kelvin: 2000, max_kelvin: 6500 }) },
  { entity_id: "light.living_ceiling", name: "Living room ceiling", state: "on", capabilities: caps({ color_temp: true, min_kelvin: 2200, max_kelvin: 6500 }) },
  { entity_id: "light.living_floor_lamp", name: "Floor lamp", state: "on", capabilities: caps({ color_temp: true, color: true, min_kelvin: 2000, max_kelvin: 6500 }) },
  { entity_id: "light.living_tv_strip", name: "TV LED strip", state: "on", capabilities: caps({ color: true }) },
  { entity_id: "light.living_reading", name: "Reading lamp", state: "off", capabilities: caps({}) },
  { entity_id: "light.toilet", name: "Toilet light", state: "off", capabilities: caps({ color_temp: true, min_kelvin: 2200, max_kelvin: 4000 }) },
  { entity_id: "light.hallway", name: "Hallway", state: "unavailable", capabilities: caps({}) },
  { entity_id: "light.office_desk", name: "Office desk lamp", state: "on", capabilities: caps({ color_temp: true, color: true, min_kelvin: 2000, max_kelvin: 6500 }) },
].sort((a, b) => a.entity_id.localeCompare(b.entity_id));

const ls = (on: boolean | null, brightness: number | null, kelvin: number | null = null, rgb: [number, number, number] | null = null): LightSetting => ({
  on,
  brightness,
  color_temp_kelvin: kelvin,
  rgb_color: rgb,
});

const scene = (id: string, name: string, def: LightSetting | null, lights: Record<string, LightSetting> = {}): Scene => ({
  id,
  name,
  default: def,
  lights,
});

const sun = (event: SunSpec["event"], p: Partial<SunSpec> = {}): SunSpec => ({
  event,
  elevation: null,
  direction: null,
  offset_minutes: 0,
  compression: 100,
  clamp: null,
  ...p,
});

let kfSeq = 0;
const kf = (scene_id: string, p: Partial<Keyframe> & Pick<Keyframe, "kind">): Keyframe => ({
  id: `kf${++kfSeq}`,
  scene_id,
  clock_time: null,
  sun: null,
  transition: { kind: "blend", fade_minutes: 10, easing: { preset: "linear", bezier: null } },
  auto_on: false,
  reset_dimmer: false,
  ...p,
});

interface DayScenes {
  /** 06:30 */
  early: string;
  /** 07:30 */
  morning: string;
  /** Solar noon */
  noon: string;
  /** Sunset + 30 min */
  evening: string;
  /** 23:30 */
  late: string;
}

/**
 * The house's "Every day" Timeline: 06:30, 07:30, solar noon (Compression
 * 100 %), sunset + 30 min (Compression 60 %) and 23:30.
 */
function everyDay(prefix: string, s: DayScenes, p: { earlyAutoOn?: boolean; lateFade?: number } = {}) {
  return {
    id: `${prefix}_every`,
    name: "Every day",
    weekdays: [0, 1, 2, 3, 4, 5, 6],
    keyframes: [
      kf(s.early, {
        kind: "clock",
        clock_time: "06:30",
        auto_on: p.earlyAutoOn ?? false,
        transition: { kind: "fade", fade_minutes: 15, easing: { preset: "ease_out", bezier: null } },
      }),
      kf(s.morning, { kind: "clock", clock_time: "07:30" }),
      kf(s.noon, { kind: "solar", sun: sun("noon", { compression: 100 }), transition: { kind: "blend", fade_minutes: 10, easing: { preset: "ease_in_out", bezier: null } } }),
      kf(s.evening, { kind: "solar", sun: sun("sunset", { offset_minutes: 30, compression: 60 }) }),
      kf(s.late, {
        kind: "clock",
        clock_time: "23:30",
        reset_dimmer: true,
        transition: { kind: "fade", fade_minutes: p.lateFade ?? 30, easing: { preset: "linear", bezier: null } },
      }),
    ],
  };
}

const base = { boost_color: "timeline" as const, update_interval_s: 30, dimmer_responses: {}, light_options: {} };

const bedroom: LightGroup = {
  ...base,
  id: "bedroom",
  name: "Bedroom",
  lights: ["light.bedroom_ceiling", "light.bedroom_bedside"],
  hold_policy: "hold_group",
  hold_release_minutes: 0,
  scenes: {
    b_wake: scene("b_wake", "Wake up", ls(true, 50, 2700)),
    b_morning: scene("b_morning", "Morning", ls(true, 80, 4000)),
    b_bright: scene("b_bright", "Bright", ls(true, 100, 4500)),
    b_evening: scene("b_evening", "Evening", ls(true, 40, 2000), { "light.bedroom_bedside": ls(null, 25) }),
    // A colour, not a colour temperature: a relative colour temperature leaves it alone.
    b_night: scene("b_night", "Night", ls(true, 8, null, [255, 70, 20]), { "light.bedroom_ceiling": ls(false, null) }),
  },
  timelines: {
    b_every: everyDay("b", { early: "b_wake", morning: "b_morning", noon: "b_bright", evening: "b_evening", late: "b_night" }, { earlyAutoOn: true }),
  },
};

const bathroom: LightGroup = {
  ...base,
  id: "bathroom",
  name: "Bathroom",
  lights: ["light.bathroom_ceiling", "light.bathroom_mirror"],
  hold_policy: "hold_light",
  hold_release_minutes: 0,
  scenes: {
    // Used at 06:30 and 23:30.
    w_wind: scene("w_wind", "wind down", ls(true, 35, 2202), { "light.bathroom_mirror": ls(null, 50) }),
    w_morning: scene("w_morning", "Morning", ls(true, 100, 4000)),
    w_bright: scene("w_bright", "Bright", ls(true, 100, 5000)),
    w_evening: scene("w_evening", "Evening", ls(true, 80, 2202)),
  },
  timelines: {
    w_every: everyDay("w", { early: "w_wind", morning: "w_morning", noon: "w_bright", evening: "w_evening", late: "w_wind" }, { lateFade: 15 }),
  },
};

const dining: LightGroup = {
  ...base,
  id: "dining",
  name: "Dining room",
  lights: ["light.dining_pendant_1", "light.dining_pendant_2", "light.dining_pendant_3", "light.dining_spots", "light.dining_cabinet"],
  hold_policy: "hold_group",
  hold_release_minutes: 0,
  scenes: {
    // Used at 06:30 and 23:30; per-light values on 4 of the 5 lights.
    d_wind: scene("d_wind", "wind down", ls(true, 30, 2202), {
      "light.dining_pendant_1": ls(null, 20),
      "light.dining_pendant_2": ls(null, 20, 2400),
      "light.dining_spots": ls(false, null),
      "light.dining_cabinet": ls(null, 40, null, [255, 140, 60]),
    }),
    d_morning: scene("d_morning", "Morning", ls(true, 90, 4000)),
    d_bright: scene("d_bright", "Bright", ls(true, 100, 4500), { "light.dining_cabinet": ls(false, null) }),
    d_evening: scene("d_evening", "Evening", ls(true, 80, 2700), { "light.dining_spots": ls(null, 60) }),
  },
  timelines: {
    d_every: everyDay("d", { early: "d_wind", morning: "d_morning", noon: "d_bright", evening: "d_evening", late: "d_wind" }),
  },
};

const living: LightGroup = {
  ...base,
  id: "living",
  name: "Living room",
  lights: ["light.living_ceiling", "light.living_floor_lamp", "light.living_tv_strip", "light.living_reading"],
  hold_policy: "hold_group",
  hold_release_minutes: 0,
  scenes: {
    l_early: scene("l_early", "Early", ls(true, 40, 2700), { "light.living_tv_strip": ls(false, null), "light.living_reading": ls(false, null) }),
    l_morning: scene("l_morning", "Morning", ls(true, 70, 3500), { "light.living_tv_strip": ls(false, null) }),
    l_day: scene("l_day", "Day", ls(true, 100, 4500), {
      "light.living_floor_lamp": ls(false, null),
      "light.living_tv_strip": ls(false, null),
      "light.living_reading": ls(false, null),
    }),
    l_evening: scene("l_evening", "Evening", ls(true, 70, 2700), {
      "light.living_ceiling": ls(null, 45),
      "light.living_tv_strip": ls(null, 40, null, [255, 120, 40]),
      "light.living_reading": ls(null, 80),
    }),
    l_night: scene("l_night", "Night", ls(true, 15, 2200), {
      "light.living_ceiling": ls(false, null),
      "light.living_reading": ls(false, null),
      "light.living_tv_strip": ls(null, 10, null, [180, 40, 10]),
    }),
  },
  timelines: {
    l_every: everyDay("l", { early: "l_early", morning: "l_morning", noon: "l_day", evening: "l_evening", late: "l_night" }),
  },
};

const toilet: LightGroup = {
  ...base,
  id: "toilet",
  name: "Toilet",
  lights: ["light.toilet"],
  hold_policy: "enforce",
  hold_release_minutes: 0,
  scenes: {
    t_early: scene("t_early", "Early", ls(true, 30, 2700)),
    t_morning: scene("t_morning", "Morning", ls(true, 80, 3500)),
    t_bright: scene("t_bright", "Bright", ls(true, 100, 4000)),
    t_evening: scene("t_evening", "Evening", ls(true, 45, 2700)),
    t_night: scene("t_night", "Night", ls(true, 10, 2200)),
  },
  timelines: {
    t_every: everyDay("t", { early: "t_early", morning: "t_morning", noon: "t_bright", evening: "t_evening", late: "t_night" }, { lateFade: 10 }),
  },
};

const minutesAgo = (m: number) => new Date(Date.now() - m * 60_000).toISOString();

type ChangeFields = Partial<ManualChangeRecord> & Pick<ManualChangeRecord, "entity_id" | "light_name" | "source" | "summary">;

const change = (p: ChangeFields, ago: number): ManualChangeRecord => ({
  at: minutesAgo(ago),
  policy: "hold_group",
  source_name: null,
  source_entity_id: null,
  service: null,
  context_id: `01J${Math.random().toString(36).slice(2, 12).toUpperCase()}`,
  expected: ls(true, 55, 2700),
  observed: ls(true, 100, 4000),
  in_flight: false,
  ...p,
});

/** Recent Manual Changes per Light Group, newest first; the newest one is the current Manual Hold. */
export function sampleManualChanges(): Record<string, ManualChangeRecord[]> {
  return {
    living: [
      change(
        {
          entity_id: "light.living_tv_strip",
          light_name: "TV LED strip",
          source: "automation",
          source_name: "Movie night",
          source_entity_id: "automation.movie_night",
          service: "light.turn_on",
          expected: ls(true, 40, null, [255, 120, 40]),
          observed: ls(true, 8, null, [70, 40, 255]),
          summary: "TV LED strip was dimmed to 8% and turned blue by the automation Movie night.",
        },
        4,
      ),
      change(
        {
          entity_id: "light.living_reading",
          light_name: "Reading lamp",
          source: "service",
          service: "light.turn_off",
          expected: ls(true, 80),
          observed: ls(false, null),
          summary: "Reading lamp was turned off by a light.turn_off service call.",
        },
        135,
      ),
      change(
        {
          entity_id: "light.living_floor_lamp",
          light_name: "Floor lamp",
          source: "device",
          source_name: "Hue Dimmer Remote",
          expected: ls(true, 55, 2700),
          observed: ls(true, 100, 2700),
          in_flight: true,
          summary: "Floor lamp was set to 100% outside Home Assistant (device or app).",
        },
        60 * 20,
      ),
      change(
        {
          entity_id: "light.living_ceiling",
          light_name: "Living room ceiling",
          source: "user",
          source_name: "Steven",
          source_entity_id: "person.steven",
          service: "light.turn_on",
          expected: ls(true, 35, 2700),
          observed: ls(true, 90, 5000),
          summary: "Living room ceiling was set to 90%, 5000 K by Steven.",
        },
        60 * 26,
      ),
    ],
    bathroom: [
      change(
        {
          entity_id: "light.bathroom_mirror",
          light_name: "Mirror light",
          policy: "hold_light",
          source: "device",
          source_name: "Hue Dimmer Remote",
          expected: ls(true, 80, 2202),
          observed: ls(true, 100, 4000),
          summary: "Mirror light was set to 100%, 4000 K outside Home Assistant (device or app).",
        },
        12,
      ),
    ],
    toilet: [
      change(
        {
          entity_id: "light.toilet",
          light_name: "Toilet light",
          policy: "enforce",
          source: "script",
          source_name: "Cleaning mode",
          source_entity_id: "script.cleaning_mode",
          service: "light.turn_on",
          expected: ls(true, 80, 3500),
          observed: ls(true, 100, 4000),
          summary: "Toilet light was set to 100%, 4000 K by the script Cleaning mode; the Timeline put it back.",
        },
        60 * 50,
      ),
    ],
  };
}

export function sampleConfig(): Config {
  const groups = [bedroom, bathroom, dining, living, toilet];
  return structuredClone({ version: 1, groups: Object.fromEntries(groups.map((g) => [g.id, g])) });
}
