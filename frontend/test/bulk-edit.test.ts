import { describe, expect, it } from "vitest";

import {
  applyBulk,
  diffSelection,
  getKeyframe,
  scaleBrightness,
  selectMatching,
  sharedScenes,
  summarize,
  type BulkContext,
  type BulkEdit,
  type Groups,
  type KeyframeRef,
} from "../src/bulk-edit";
import type { Capabilities, Keyframe, LightGroup, LightSetting, Scene, SunSpec } from "../src/types";

const caps = (p: Partial<Capabilities>): Capabilities => ({
  brightness: true,
  color_temp: true,
  color: false,
  min_kelvin: 2000,
  max_kelvin: 6500,
  ...p,
});

const CAPS: Record<string, Capabilities> = {
  "light.bed_ceiling": caps({ min_kelvin: 2000, max_kelvin: 6500 }),
  "light.bed_side": caps({ color: true, min_kelvin: 2000, max_kelvin: 6500 }),
  "light.bath_ceiling": caps({ min_kelvin: 2202, max_kelvin: 6535 }),
  "light.bath_mirror": caps({ min_kelvin: 2700, max_kelvin: 5000 }),
};
const capabilities = (id: string) => CAPS[id] ?? caps({});

const ls = (on: boolean | null, brightness: number | null, kelvin: number | null = null, rgb: [number, number, number] | null = null): LightSetting => ({
  on,
  brightness,
  color_temp_kelvin: kelvin,
  rgb_color: rgb,
});
const scene = (id: string, name: string, def: LightSetting | null, lights: Record<string, LightSetting> = {}): Scene => ({ id, name, default: def, lights });
const sun = (event: SunSpec["event"], p: Partial<SunSpec> = {}): SunSpec => ({
  event,
  elevation: null,
  direction: null,
  offset_minutes: 0,
  compression: 100,
  clamp: null,
  ...p,
});
const kf = (id: string, scene_id: string, p: Partial<Keyframe> & Pick<Keyframe, "kind">): Keyframe => ({
  id,
  scene_id,
  clock_time: null,
  sun: null,
  transition: { kind: "blend", fade_minutes: 10, easing: { preset: "linear", bezier: null } },
  auto_on: false,
  reset_dimmer: false,
  ...p,
});

function group(id: string, name: string, lights: string[], scenes: Scene[], keyframes: Keyframe[]): LightGroup {
  return {
    id,
    name,
    lights,
    hold_policy: "hold_group",
    hold_release_minutes: 0,
    boost_color: "timeline",
    update_interval_s: 30,
    scenes: Object.fromEntries(scenes.map((s) => [s.id, s])),
    timelines: { [`${id}_tl`]: { id: `${id}_tl`, name: "Every day", weekdays: [0, 1, 2, 3, 4, 5, 6], keyframes } },
    dimmer_responses: {},
    light_options: {},
  };
}

function house(): Groups {
  const bedroom = group(
    "bedroom",
    "Bedroom",
    ["light.bed_ceiling", "light.bed_side"],
    [
      scene("b_morning", "Morning", ls(true, 50, 3000)),
      scene("b_evening", "Evening", ls(true, 40, 2000), { "light.bed_side": ls(null, 20) }),
      scene("b_night", "Night", ls(true, 10, null, [255, 60, 20]), { "light.bed_ceiling": ls(false, null) }),
    ],
    [
      kf("b1", "b_morning", { kind: "clock", clock_time: "06:30" }),
      kf("b2", "b_evening", { kind: "solar", sun: sun("sunset", { offset_minutes: 30, compression: 60 }) }),
      kf("b3", "b_night", { kind: "clock", clock_time: "23:30" }),
    ],
  );
  const bathroom = group(
    "bathroom",
    "Bathroom",
    ["light.bath_ceiling", "light.bath_mirror"],
    [
      scene("w_wind", "wind down", ls(true, 30, 2700), { "light.bath_mirror": ls(null, 50, 3000) }),
      scene("w_evening", "Evening", ls(true, 80, 2202), { "light.bath_mirror": ls(null, null, null, [255, 100, 50]) }),
    ],
    [
      kf("w1", "w_wind", { kind: "clock", clock_time: "06:30" }),
      kf("w2", "w_evening", { kind: "solar", sun: sun("sunset", { offset_minutes: 30, compression: 100, clamp: { earliest: "18:00", latest: null } }) }),
      kf("w3", "w_wind", { kind: "clock", clock_time: "23:30" }),
    ],
  );
  return { bedroom, bathroom };
}

const ref = (groupId: string, keyframeId: string): KeyframeRef => ({ groupId, timelineId: `${groupId}_tl`, keyframeId });
const SHOWN = { bedroom: "bedroom_tl", bathroom: "bathroom_tl" };
/** Fake times on the shown date: Clock Keyframes from their time, Solar Keyframes at 20:00 (sunset + 30 min). */
const minuteOf = (_g: string, k: Keyframe) =>
  k.kind === "clock" ? Number(k.clock_time!.slice(0, 2)) * 60 + Number(k.clock_time!.slice(3)) : 20 * 60 + (k.sun!.offset_minutes - 30);

const ctx = (groups: Groups, selection: KeyframeRef[]): BulkContext => ({
  groups,
  selection,
  capabilities,
  lightName: (id) => id.replace("light.", ""),
  minuteOf,
});
const edit = (p: Partial<BulkEdit>): BulkEdit => ({ keyframe: {}, light: {}, sceneChoices: {}, ...p });

describe("Select matching", () => {
  it("adds keyframes in other Light Groups with the same Anchor, ignoring Compression, Clamp Window and Scene", () => {
    const groups = house();
    expect(selectMatching(groups, SHOWN, [ref("bedroom", "b3")])).toEqual([ref("bedroom", "b3"), ref("bathroom", "w3")]);
    // Solar: same Sun Event + offset, different Compression and a Clamp Window.
    expect(selectMatching(groups, SHOWN, [ref("bedroom", "b2")])).toEqual([ref("bedroom", "b2"), ref("bathroom", "w2")]);
  });

  it("does not match a different offset or a clock time in the same Light Group", () => {
    const groups = house();
    groups.bathroom.timelines.bathroom_tl.keyframes[1].sun!.offset_minutes = 45;
    expect(selectMatching(groups, SHOWN, [ref("bedroom", "b2")])).toEqual([ref("bedroom", "b2")]);
    // 06:30 in the Bedroom matches the Bathroom's 06:30, not its own other keyframes.
    expect(selectMatching(groups, SHOWN, [ref("bedroom", "b1")])).toEqual([ref("bedroom", "b1"), ref("bathroom", "w1")]);
  });

  it("only looks at the Timeline shown for each group", () => {
    const groups = house();
    expect(selectMatching(groups, { bedroom: "bedroom_tl" }, [ref("bedroom", "b3")])).toEqual([ref("bedroom", "b3")]);
  });
});

describe("time", () => {
  it("shifts a mixed Clock + Solar selection: clock time moves, Solar offset moves", () => {
    const groups = house();
    const res = applyBulk(ctx(groups, [ref("bedroom", "b3"), ref("bedroom", "b2"), ref("bathroom", "w2")]), edit({ keyframe: { shiftMinutes: -45 } }));
    expect(getKeyframe(res.groups, ref("bedroom", "b3"))!.clock_time).toBe("22:45");
    expect(getKeyframe(res.groups, ref("bedroom", "b2"))!.sun!.offset_minutes).toBe(-15);
    expect(getKeyframe(res.groups, ref("bedroom", "b2"))!.kind).toBe("solar");
    expect(getKeyframe(res.groups, ref("bathroom", "w2"))!.sun!.offset_minutes).toBe(-15);
    expect(res.minutes["bedroom/b2"]).toBe(19 * 60 + 15);
  });

  it("keeps Timeline order after a shift", () => {
    const groups = house();
    const res = applyBulk(ctx(groups, [ref("bedroom", "b1")]), edit({ keyframe: { clockTime: "21:00" } }));
    expect(res.groups.bedroom.timelines.bedroom_tl.keyframes.map((k) => k.id)).toEqual(["b2", "b1", "b3"]);
  });

  it("skips kind-specific fields on keyframes of the other kind", () => {
    const groups = house();
    const res = applyBulk(ctx(groups, [ref("bedroom", "b1"), ref("bedroom", "b2")]), edit({ keyframe: { compression: 30, clockTime: "07:00" } }));
    expect(getKeyframe(res.groups, ref("bedroom", "b1"))!.sun).toBeNull();
    expect(getKeyframe(res.groups, ref("bedroom", "b1"))!.clock_time).toBe("07:00");
    expect(getKeyframe(res.groups, ref("bedroom", "b2"))!.sun!.compression).toBe(30);
    expect(getKeyframe(res.groups, ref("bedroom", "b2"))!.clock_time).toBeNull();
  });
});

describe("brightness", () => {
  it("relative is proportional, applied to the Scene Default and every override that sets it", () => {
    const groups = house();
    const res = applyBulk(ctx(groups, [ref("bedroom", "b2")]), edit({ light: { brightness: { mode: "relative", percent: -20 } } }));
    const s = res.groups.bedroom.scenes.b_evening;
    expect(s.default!.brightness).toBe(32);
    expect(s.lights["light.bed_side"].brightness).toBe(16);
  });

  it("relative is clamped to 1-100 % and never switches a light off", () => {
    expect(scaleBrightness(80, 50)).toBe(100);
    expect(scaleBrightness(2, -90)).toBe(1);
    expect(scaleBrightness(1, -100)).toBe(1);
    expect(scaleBrightness(0, 50)).toBe(0);
  });

  it("absolute sets the Scene Default only; overrides keep their value", () => {
    const groups = house();
    const res = applyBulk(ctx(groups, [ref("bedroom", "b2")]), edit({ light: { brightness: { mode: "absolute", value: 60, replaceOverrides: false } } }));
    const s = res.groups.bedroom.scenes.b_evening;
    expect(s.default!.brightness).toBe(60);
    expect(s.lights["light.bed_side"].brightness).toBe(20);
    expect(res.notes.kept).toEqual([{ property: "brightness", notes: [expect.objectContaining({ lightName: "bed_side", detail: "20%" })] }]);
  });

  it("absolute with 'Also replace per-light values' drops only that property's overrides", () => {
    const groups = house();
    const res = applyBulk(
      ctx(groups, [ref("bedroom", "b2"), ref("bedroom", "b3")]),
      edit({ light: { brightness: { mode: "absolute", value: 60, replaceOverrides: true } } }),
    );
    expect(res.groups.bedroom.scenes.b_evening.lights["light.bed_side"]).toBeUndefined();
    // The Night override only sets power: kept.
    expect(res.groups.bedroom.scenes.b_night.lights["light.bed_ceiling"]).toEqual(ls(false, null));
    expect(res.notes.replaced[0].notes.map((n) => n.lightName)).toEqual(["bed_side"]);
  });
});

describe("colour temperature", () => {
  it("relative is in kelvin, clamped to each light's range", () => {
    const groups = house();
    const res = applyBulk(ctx(groups, [ref("bathroom", "w1")]), edit({ light: { kelvin: { mode: "relative", delta: -600 } }, sceneChoices: { "bathroom/w_wind": "everywhere" } }));
    const s = res.groups.bathroom.scenes.w_wind;
    // Default 2700 - 600 = 2100: held at the group's lowest (2202); the mirror (min 2700) is clamped too.
    expect(s.default!.color_temp_kelvin).toBe(2202);
    expect(s.lights["light.bath_mirror"].color_temp_kelvin).toBe(2700);
    expect(res.notes.clamped.map((n) => `${n.lightName} ${n.detail}`)).toEqual(["bath_ceiling 2202 K", "bath_mirror 2700 K"]);
  });

  it("relative leaves RGB colours alone and says so", () => {
    const groups = house();
    const res = applyBulk(ctx(groups, [ref("bedroom", "b3"), ref("bathroom", "w2")]), edit({ light: { kelvin: { mode: "relative", delta: 300 } } }));
    // Bedroom Night's default is RGB: unchanged (so the group is unchanged).
    expect(res.groups.bedroom).toBeUndefined();
    const s = res.groups.bathroom.scenes.w_evening;
    expect(s.default!.color_temp_kelvin).toBe(2502);
    expect(s.lights["light.bath_mirror"].rgb_color).toEqual([255, 100, 50]);
    expect(res.notes.rgbSkipped.length).toBe(2);
  });

  it("absolute replaces an RGB Scene Default", () => {
    const groups = house();
    const res = applyBulk(ctx(groups, [ref("bedroom", "b3")]), edit({ light: { kelvin: { mode: "absolute", value: 2400, replaceOverrides: false } } }));
    expect(res.groups.bedroom.scenes.b_night.default).toEqual(ls(true, 10, 2400, null));
  });
});

describe("shared Scenes", () => {
  it("lists other keyframes using a selected keyframe's Scene", () => {
    const groups = house();
    const shared = sharedScenes(groups, [ref("bathroom", "w3"), ref("bedroom", "b3")]);
    expect(shared).toHaveLength(1);
    expect(shared[0]).toMatchObject({ groupId: "bathroom", sceneName: "wind down", others: [ref("bathroom", "w1")] });
    // Both users selected: not shared.
    expect(sharedScenes(groups, [ref("bathroom", "w1"), ref("bathroom", "w3")])).toEqual([]);
  });

  it("'Only the selected keyframes' copies the Scene, named after the keyframe", () => {
    const groups = house();
    const res = applyBulk(ctx(groups, [ref("bathroom", "w3")]), edit({ light: { brightness: { mode: "relative", percent: -20 } } }));
    const g = res.groups.bathroom;
    const moved = getKeyframe(res.groups, ref("bathroom", "w3"))!;
    expect(moved.scene_id).not.toBe("w_wind");
    expect(g.scenes[moved.scene_id].name).toBe("wind down (23:30)");
    expect(g.scenes[moved.scene_id].default!.brightness).toBe(24);
    // The original stays for 06:30.
    expect(getKeyframe(res.groups, ref("bathroom", "w1"))!.scene_id).toBe("w_wind");
    expect(g.scenes.w_wind.default!.brightness).toBe(30);
    expect(res.notes.copies).toEqual([{ groupId: "bathroom", groupName: "Bathroom", from: "wind down", to: "wind down (23:30)" }]);
  });

  it("'Change everywhere' edits the Scene in place, once", () => {
    const groups = house();
    const res = applyBulk(
      ctx(groups, [ref("bathroom", "w3")]),
      edit({ light: { brightness: { mode: "relative", percent: -20 } }, sceneChoices: { "bathroom/w_wind": "everywhere" } }),
    );
    expect(Object.keys(res.groups.bathroom.scenes)).toHaveLength(2);
    expect(res.groups.bathroom.scenes.w_wind.default!.brightness).toBe(24);
  });

  it("applies a relative change once per Scene even when several selected keyframes use it", () => {
    const groups = house();
    const res = applyBulk(ctx(groups, [ref("bathroom", "w1"), ref("bathroom", "w3")]), edit({ light: { brightness: { mode: "relative", percent: -50 } } }));
    expect(res.groups.bathroom.scenes.w_wind.default!.brightness).toBe(15);
  });
});

describe("summary and before → after", () => {
  it("shows shared values or Mixed", () => {
    const groups = house();
    const s = summarize(groups, [ref("bedroom", "b3"), ref("bathroom", "w3"), ref("bathroom", "w2")]);
    expect(s.allClock).toBe(false);
    expect(s.transitionKind).toEqual({ mixed: false, value: "blend" });
    expect(s.brightness.mixed).toBe(true);
    expect(summarize(groups, [ref("bedroom", "b3"), ref("bathroom", "w3")]).clockTime).toEqual({ mixed: false, value: "23:30" });
  });

  it("lists what changed per keyframe", () => {
    const groups = house();
    const res = applyBulk(ctx(groups, [ref("bathroom", "w3")]), edit({ light: { brightness: { mode: "relative", percent: -20 } } }));
    const rows = diffSelection(groups, { ...groups, ...res.groups }, [ref("bathroom", "w3")], (id) => id);
    expect(rows[0]).toMatchObject({ groupName: "Bathroom", keyframe: "23:30" });
    expect(rows[0].changes).toEqual([
      { label: "Scene", before: "wind down", after: "wind down (23:30)" },
      { label: "Scene Default", before: "30% · 2700 K", after: "24% · 2700 K" },
      { label: "light.bath_mirror", before: "50% · 3000 K", after: "40% · 3000 K" },
    ]);
  });
});
