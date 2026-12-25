import { beforeEach, describe, expect, it, vi } from "vitest";

import { createMockHass } from "../dev/mock-hass";
import type { MockBackend } from "../dev/mock-hass";
import { store } from "../src/store";

vi.stubGlobal("window", globalThis);
vi.stubGlobal("matchMedia", () => ({ matches: false }));
vi.stubGlobal("addEventListener", () => undefined);
vi.stubGlobal("removeEventListener", () => undefined);

let mock: MockBackend;
let sent: string[];

async function open(empty = false) {
  store.disconnect();
  Object.assign(store, { config: store.saved, loaded: false, page: "house", groupId: "" });
  const hass = createMockHass({ latency: 0, empty });
  mock = hass.mock;
  sent = [];
  const handle = mock.handle.bind(mock);
  mock.handle = (msg) => (sent.push(String(msg.type).replace("keyframe_lights/", "")), handle(msg));
  store.connect(hass);
  await vi.waitFor(() => expect(store.loaded).toBe(true));
}
const saves = () => sent.filter((t) => t === "group/save" || t === "group/delete");
const key = (group: string, i: number) => `${group}|${store.timelineOf(store.config.groups[group]).keyframes[i].id}`;

beforeEach(() => open());

describe("editing", () => {
  it("sends nothing before Save, then only the Light Groups that changed", async () => {
    store.openRoom("dining");
    store.setBrightness(store.group.lights[0], 33);
    expect(store.dirty).toBe(true);
    expect(saves()).toEqual([]);
    await store.save();
    expect(saves()).toEqual(["group/save"]);
    expect(store.dirty).toBe(false);
    expect(mock.config.groups.dining).toEqual(store.config.groups.dining);
  });

  it("undoes back to the saved Config", () => {
    store.openRoom("dining");
    store.setBrightness(store.group.lights[0], 33);
    store.undo();
    expect(store.dirty).toBe(false);
  });

  it("keeps unsaved changes when the panel is left and opened again", async () => {
    store.openRoom("dining");
    store.setBrightness(store.group.lights[0], 33);
    const edited = store.config;
    const hass = store.hass!;
    store.disconnect();
    store.connect({ ...hass, connection: { ...hass.connection } });
    await vi.waitFor(() => expect(sent.filter((t) => t === "config")).toHaveLength(2));
    expect(store.config).toBe(edited);
    expect(store.dirty).toBe(true);
  });

  it("does not lose an edit made while saving", async () => {
    store.openRoom("dining");
    store.setBrightness(store.group.lights[0], 33);
    const saving = store.save();
    store.setBrightness(store.group.lights[0], 44);
    await saving;
    expect(store.dirty).toBe(true);
    await store.save();
    expect(store.dirty).toBe(false);
  });

  it("moves a light between Light Groups in one Save", async () => {
    // bathroom is saved before living alphabetically; the group that gives the light up has to go first.
    store.openRoom("living");
    const light = store.group.lights[0];
    store.edit((g) => (g.lights = g.lights.filter((l) => l !== light)));
    store.openRoom("bathroom");
    store.edit((g) => g.lights.push(light));
    await store.save();
    expect(store.dirty).toBe(false);
    expect(mock.config.groups.bathroom.lights).toContain(light);
  });

  it("deletes a Light Group on Save, not before", async () => {
    store.openRoom("toilet");
    store.removeGroup();
    expect(mock.config.groups.toilet).toBeDefined();
    await store.save();
    expect(mock.config.groups.toilet).toBeUndefined();
    expect(store.dirty).toBe(false);
  });

  it("keeps a Light Group unsaved when the backend refuses it", async () => {
    store.openRoom("dining");
    store.edit((_g, t) => (t.keyframes = []));
    await store.save();
    expect(store.dirty).toBe(true);
    expect(store.message).toContain("not saved");
  });
});

describe("keyframes", () => {
  it("moves keyframes of several rooms together and stops at a neighbour", () => {
    const keys = [key("dining", 4), key("bathroom", 4)];
    const before = keys.map((k) => store.minuteOf(k));
    store.move(keys, -60);
    expect(keys.map((k) => store.minuteOf(k))).toEqual(before.map((m) => m - 60));
    store.move(keys, -1000);
    expect(store.minuteOf(keys[0])).toBeGreaterThan(store.minuteOf(key("dining", 3)));
  });

  it("finds the keyframes with the same Anchor in other rooms", () => {
    const groups = store.matching(key("dining", 4)).map((k) => k.split("|")[0]);
    expect(groups).toContain("dining");
    expect(groups.length).toBeGreaterThan(1);
  });

  it("gives every weekday to exactly one Timeline", () => {
    store.openRoom("dining");
    const first = store.timeline.id;
    store.addTimeline();
    store.assignDay(store.timeline.id, 2);
    const days = () => Object.values(store.group.timelines).flatMap((t) => t.weekdays).sort();
    expect(days()).toEqual([0, 1, 2, 3, 4, 5, 6]);
    expect(store.group.timelines[first].weekdays).not.toContain(2);
    store.removeTimeline(store.timeline.id);
    expect(days()).toEqual([0, 1, 2, 3, 4, 5, 6]);
  });

  it("offers elevation keyframes a direction that fits their time", () => {
    store.openRoom("dining");
    store.setAnchor([store.key], "elevation");
    expect(store.kf.sun?.direction).toMatch(/rising|setting/);
    expect(store.kf.sun?.elevation).not.toBeNull();
  });
});

describe("the real lights", () => {
  it("shows the Scene only while asked, and hands the lights back", async () => {
    store.openRoom("dining");
    store.set({ onLights: true });
    await vi.waitFor(() => expect(sent).toContain("preview/scene"));
    store.go("house");
    await vi.waitFor(() => expect(sent).toContain("preview/stop"));
  });

  it("hands the lights back when the panel is left", async () => {
    store.openRoom("dining");
    store.set({ onLights: true });
    store.disconnect();
    await vi.waitFor(() => expect(sent).toContain("preview/stop"));
  });

  it("releases a Manual Hold", async () => {
    await vi.waitFor(() => expect(store.holdsOf("living").length).toBeGreaterThan(0));
    await store.release("living");
    await vi.waitFor(() => expect(store.holdsOf("living")).toEqual([]));
  });

  it("selects the Active Timeline and goes back to Automatic", async () => {
    store.openRoom("dining");
    const id = store.timeline.id;
    await store.select(id);
    await vi.waitFor(() => expect(store.selectedOf("dining")).toBe(id));
    await store.select(null);
    await vi.waitFor(() => expect(store.selectedOf("dining")).toBeNull());
  });
});

it("starts with the setup page when there are no Light Groups", async () => {
  await open(true);
  expect(store.page).toBe("setup");
});
