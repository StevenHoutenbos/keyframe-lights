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

export const LIGHTS: MockLight[] = [
  { entity_id: "light.living_ceiling", name: "Living room ceiling", state: "on", capabilities: caps({ color_temp: true, min_kelvin: 2200, max_kelvin: 6500 }) },
  { entity_id: "light.living_floor_lamp", name: "Floor lamp", state: "on", capabilities: caps({ color_temp: true, color: true, min_kelvin: 2000, max_kelvin: 6500 }) },
  { entity_id: "light.living_tv_strip", name: "TV LED strip", state: "on", capabilities: caps({ color: true }) },
  { entity_id: "light.living_reading", name: "Reading lamp", state: "off", capabilities: caps({}) },
  { entity_id: "light.kitchen_spots", name: "Kitchen spots", state: "on", capabilities: caps({ color_temp: true, min_kelvin: 2700, max_kelvin: 5000 }) },
  { entity_id: "light.kitchen_pendant", name: "Kitchen pendant", state: "on", capabilities: caps({ color_temp: true, color: true, min_kelvin: 2000, max_kelvin: 6500 }) },
  { entity_id: "light.hallway", name: "Hallway", state: "unavailable", capabilities: caps({}) },
  { entity_id: "light.bedroom", name: "Bedroom", state: "off", capabilities: caps({ color_temp: true, min_kelvin: 2200, max_kelvin: 4000 }) },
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

const living: LightGroup = {
  id: "living",
  name: "Living room",
  lights: ["light.living_ceiling", "light.living_floor_lamp", "light.living_tv_strip", "light.living_reading"],
  hold_policy: "hold_group",
  boost_color: "timeline",
  update_interval_s: 30,
  scenes: {
    lr_morning: scene("lr_morning", "Morning", ls(true, 60, 3000), { "light.living_tv_strip": ls(false, null) }),
    lr_day: scene("lr_day", "Day", ls(true, 100, 4500), {
      "light.living_floor_lamp": ls(false, null),
      "light.living_tv_strip": ls(false, null),
      "light.living_reading": ls(false, null),
    }),
    lr_evening: scene("lr_evening", "Evening", ls(true, 55, 2700), {
      "light.living_ceiling": ls(null, 35),
      "light.living_tv_strip": ls(null, 40, null, [255, 120, 40]),
      "light.living_reading": ls(null, 80),
    }),
    lr_night: scene("lr_night", "Night", ls(true, 15, 2200), {
      "light.living_ceiling": ls(false, null),
      "light.living_reading": ls(false, null),
      "light.living_tv_strip": ls(null, 10, null, [180, 40, 10]),
    }),
    lr_off: scene("lr_off", "Off", ls(false, null)),
  },
  timelines: {
    lr_weekdays: {
      id: "lr_weekdays",
      name: "Weekdays",
      weekdays: [0, 1, 2, 3, 4],
      keyframes: [
        kf("lr_morning", {
          kind: "clock",
          clock_time: "06:45",
          auto_on: true,
          transition: { kind: "fade", fade_minutes: 20, easing: { preset: "ease_out", bezier: null } },
        }),
        kf("lr_day", {
          kind: "solar",
          sun: sun("sunrise", { offset_minutes: 45, compression: 40, clamp: { earliest: "07:30", latest: "09:30" } }),
          transition: { kind: "blend", fade_minutes: 10, easing: { preset: "ease_in_out", bezier: null } },
        }),
        kf("lr_evening", { kind: "solar", sun: sun("sunset", { offset_minutes: -30, compression: 70 }) }),
        kf("lr_night", {
          kind: "clock",
          clock_time: "22:30",
          transition: { kind: "fade", fade_minutes: 30, easing: { preset: "linear", bezier: null } },
        }),
        kf("lr_off", {
          kind: "clock",
          clock_time: "23:45",
          reset_dimmer: true,
          transition: { kind: "fade", fade_minutes: 15, easing: { preset: "ease_in", bezier: null } },
        }),
      ],
    },
    lr_weekend: {
      id: "lr_weekend",
      name: "Weekend",
      weekdays: [5, 6],
      keyframes: [
        kf("lr_morning", {
          kind: "clock",
          clock_time: "08:30",
          auto_on: true,
          transition: { kind: "fade", fade_minutes: 30, easing: { preset: "ease_out", bezier: null } },
        }),
        kf("lr_day", { kind: "solar", sun: sun("noon", { compression: 50 }) }),
        kf("lr_evening", { kind: "solar", sun: sun("elevation", { elevation: 6, direction: "setting", compression: 80 }) }),
        kf("lr_night", {
          kind: "clock",
          clock_time: "23:30",
          transition: { kind: "fade", fade_minutes: 30, easing: { preset: "linear", bezier: null } },
        }),
      ],
    },
  },
  dimmer_responses: {},
  light_options: {},
};

const kitchen: LightGroup = {
  id: "kitchen",
  name: "Kitchen",
  lights: ["light.kitchen_spots", "light.kitchen_pendant"],
  hold_policy: "hold_light",
  boost_color: "timeline",
  update_interval_s: 20,
  scenes: {
    k_bright: scene("k_bright", "Bright", ls(true, 100, 4000)),
    k_cooking: scene("k_cooking", "Cooking", ls(true, 90, 3500), { "light.kitchen_pendant": ls(null, 70, null, [255, 170, 90]) }),
    k_dim: scene("k_dim", "Dim", ls(true, 25, 2700)),
    k_off: scene("k_off", "Off", ls(false, null)),
  },
  timelines: {
    k_every: {
      id: "k_every",
      name: "Every day",
      weekdays: [0, 1, 2, 3, 4, 5, 6],
      keyframes: [
        kf("k_bright", {
          kind: "solar",
          auto_on: true,
          sun: sun("dawn", { compression: 30, clamp: { earliest: "06:00", latest: null } }),
          transition: { kind: "fade", fade_minutes: 15, easing: { preset: "ease_out", bezier: null } },
        }),
        kf("k_cooking", { kind: "clock", clock_time: "18:00" }),
        kf("k_dim", { kind: "solar", sun: sun("dusk", { offset_minutes: 30, compression: 50 }) }),
        kf("k_off", {
          kind: "clock",
          clock_time: "23:15",
          reset_dimmer: true,
          transition: { kind: "fade", fade_minutes: 10, easing: { preset: "linear", bezier: null } },
        }),
      ],
    },
  },
  dimmer_responses: {},
  light_options: {},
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
    kitchen: [
      change(
        {
          entity_id: "light.kitchen_pendant",
          light_name: "Kitchen pendant",
          policy: "hold_light",
          source: "device",
          source_name: "Hue Dimmer Remote",
          expected: ls(true, 70, null, [255, 170, 90]),
          observed: ls(true, 100, 4000),
          summary: "Kitchen pendant was set to 100%, 4000 K outside Home Assistant (device or app).",
        },
        12,
      ),
      change(
        {
          entity_id: "light.kitchen_spots",
          light_name: "Kitchen spots",
          policy: "enforce",
          source: "script",
          source_name: "Cleaning mode",
          source_entity_id: "script.cleaning_mode",
          service: "light.turn_on",
          expected: ls(true, 90, 3500),
          observed: ls(true, 100, 5000),
          summary: "Kitchen spots were set to 100%, 5000 K by the script Cleaning mode; the Timeline put them back.",
        },
        60 * 50,
      ),
    ],
  };
}

export function sampleConfig(): Config {
  return structuredClone({ version: 1, groups: { [living.id]: living, [kitchen.id]: kitchen } });
}
