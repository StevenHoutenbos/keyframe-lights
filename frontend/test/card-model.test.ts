import { describe, expect, it } from "vitest";

import { cardView, findTimelineEntity, formatTime, percentAt, type CardConfig, type CardHass, type EntityState } from "../src/card/card-model";

const config: CardConfig = { type: "custom:keyframe-lights-card", entity: "light.living_room" };

const light = (state: string, attributes: Record<string, unknown> = {}): EntityState => ({
  entity_id: "light.living_room",
  state,
  attributes: { friendly_name: "Living room", brightness: 184, ...attributes },
});

const select = (state: string): EntityState => ({
  entity_id: "select.living_room_timeline_selection",
  state,
  attributes: { options: ["Automatic", "Workday", "Evening"] },
});

const hassWith = (states: EntityState[], extra: Partial<CardHass> = {}): CardHass => ({
  states: Object.fromEntries(states.map((s) => [s.entity_id, s])),
  config: { time_zone: "Europe/Amsterdam" },
  locale: { language: "en", time_format: "24" },
  callService: () => undefined,
  ...extra,
});

describe("cardView", () => {
  it("is null for a missing entity", () => {
    expect(cardView(hassWith([]), config)).toBeNull();
  });

  it("follows the keyframes: brightness and the next keyframe", () => {
    const view = cardView(
      hassWith([
        light("on", {
          next_keyframe_at: "2026-11-19T22:00:00+01:00",
          next_keyframe_scene: "Wind down",
          dimmer_position: 0,
          manual_hold: false,
          held_lights: [],
        }),
      ]),
      config,
    )!;
    expect(view.percent).toBe(72);
    expect(view.away).toBe(false);
    expect(view.status).toEqual([
      { text: "72%", tone: "muted" },
      { text: "Next 22:00 Wind down", tone: "muted" },
    ]);
  });

  it("is away, with who and when, on a Manual Hold", () => {
    const view = cardView(
      hassWith([
        light("on", {
          manual_hold: true,
          manual_hold_source: "automation",
          manual_hold_at: "2026-11-19T11:26:03+01:00",
          manual_hold_cause: "Bedroom night stand changed by automation",
          next_keyframe_at: "2026-11-19T22:00:00+01:00",
        }),
      ]),
      config,
    )!;
    expect(view.away).toBe(true);
    expect(view.status[1]).toEqual({ text: "Held by automation · 11:26", tone: "hold" });
    expect(view.holdDetail).toBe("Bedroom night stand changed by automation");
  });

  it("names who held it", () => {
    const attrs = { manual_hold: true, manual_hold_at: "2026-11-19T11:26:00+01:00" };
    const status = (extra: Record<string, unknown>) =>
      cardView(hassWith([light("on", { ...attrs, ...extra })]), config)!.status[1].text;
    expect(status({ manual_hold_source: "user", manual_hold_source_name: "Steven" })).toBe("Held by Steven · 11:26");
    expect(status({ manual_hold_source: "script" })).toBe("Held by script · 11:26");
    expect(status({ manual_hold_source: "service" })).toBe("Held by service call · 11:26");
    expect(status({ manual_hold_source: "device" })).toBe("Held by device · 11:26");
    expect(status({ manual_hold_source: null })).toBe("Held by device · 11:26");
  });

  it("treats a held light (Hold Light) as a hold", () => {
    const view = cardView(hassWith([light("on", { held_lights: ["light.a"], manual_hold: false })]), config)!;
    expect(view.away).toBe(true);
    expect(view.status[1].tone).toBe("hold");
  });

  it("is away when dimmed or boosted", () => {
    const dimmed = cardView(hassWith([light("on", { dimmer_position: -0.35 })]), config)!;
    expect(dimmed.away).toBe(true);
    expect(dimmed.status[1]).toEqual({ text: "Dimmed", tone: "hold" });
    const boosted = cardView(hassWith([light("on", { dimmer_position: 0.4 })]), config)!;
    expect(boosted.status[1].text).toBe("Boosted");
    expect(cardView(hassWith([light("on", { dimmer_position: 0.004 })]), config)!.away).toBe(false);
  });

  it("is never away while off, and shows no slider value", () => {
    const view = cardView(hassWith([light("off", { brightness: null, manual_hold: true, dimmer_position: -1 })]), config)!;
    expect(view.on).toBe(false);
    expect(view.away).toBe(false);
    expect(view.percent).toBe(0);
    expect(view.status).toEqual([{ text: "Off", tone: "muted" }]);
  });

  it("flags an unavailable group", () => {
    const view = cardView(hassWith([light("unavailable")]), config)!;
    expect(view.available).toBe(false);
    expect(view.status).toEqual([{ text: "Unavailable", tone: "muted" }]);
  });

  it("says when the Timeline is paused", () => {
    const view = cardView(hassWith([light("on", { paused: true, next_keyframe_at: "2026-11-19T22:00:00+01:00" })]), config)!;
    expect(view.status[1]).toEqual({ text: "Timeline paused", tone: "muted" });
  });

  it("keeps brightness between 1 and 100 %", () => {
    expect(cardView(hassWith([light("on", { brightness: 1 })]), config)!.percent).toBe(1);
    expect(cardView(hassWith([light("on", { brightness: 255 })]), config)!.percent).toBe(100);
  });

  it("uses the configured name", () => {
    expect(cardView(hassWith([light("on")]), { ...config, name: "Lounge" })!.name).toBe("Lounge");
  });

  describe("timeline", () => {
    it("is null without a selection entity", () => {
      expect(cardView(hassWith([light("on")]), config)!.timeline).toBeNull();
    });

    it("Automatic shows the running Timeline without a mark", () => {
      const view = cardView(hassWith([light("on", { active_timeline_name: "Evening" }), select("Automatic")]), config)!;
      expect(view.timeline).toEqual({
        entityId: "select.living_room_timeline_selection",
        label: "Evening",
        selected: false,
        options: ["Automatic", "Workday", "Evening"],
        current: "Automatic",
      });
    });

    it("a selected Timeline is marked", () => {
      const view = cardView(hassWith([light("on", { active_timeline_name: "Workday" }), select("Workday")]), config)!;
      expect(view.timeline).toMatchObject({ label: "Workday", selected: true, current: "Workday" });
    });
  });
});

describe("findTimelineEntity", () => {
  const entities = {
    "light.living_room": { entity_id: "light.living_room", device_id: "dev1", platform: "keyframe_lights" },
    "select.other": { entity_id: "select.other", device_id: "dev2", platform: "keyframe_lights", translation_key: "timeline_selection" },
    "select.picked": { entity_id: "select.picked", device_id: "dev1", platform: "keyframe_lights", translation_key: "timeline_selection" },
    "select.elsewhere": { entity_id: "select.elsewhere", device_id: "dev1", platform: "other" },
  };

  it("prefers the configured entity", () => {
    expect(findTimelineEntity(hassWith([], { entities }), { ...config, timeline_entity: "select.mine" })).toBe("select.mine");
  });

  it("finds the select on the Light Group's device", () => {
    expect(findTimelineEntity(hassWith([], { entities }), config)).toBe("select.picked");
  });

  it("falls back to the default entity id", () => {
    expect(findTimelineEntity(hassWith([select("Automatic")]), config)).toBe("select.living_room_timeline_selection");
    expect(findTimelineEntity(hassWith([]), config)).toBeUndefined();
  });
});

describe("formatTime", () => {
  it("uses the Home Assistant time zone and 12/24 h setting", () => {
    const iso = "2026-11-19T21:30:00Z";
    expect(formatTime(iso, { config: { time_zone: "Europe/Amsterdam" }, locale: { language: "en", time_format: "24" } })).toBe("22:30");
    expect(formatTime(iso, { config: { time_zone: "Europe/Amsterdam" }, locale: { language: "en", time_format: "12" } })).toBe("10:30 PM");
  });

  it("writes midnight as 00:00 in 24 h time", () => {
    expect(formatTime("2026-11-19T23:00:00Z", { config: { time_zone: "Europe/Amsterdam" }, locale: { language: "en", time_format: "24" } })).toBe("00:00");
  });

  it("is empty for a broken timestamp", () => {
    expect(formatTime("nope", {})).toBe("");
  });
});

describe("percentAt", () => {
  it("maps a pointer position onto 1–100 %", () => {
    expect(percentAt(150, 100, 200)).toBe(25);
    expect(percentAt(0, 100, 200)).toBe(1);
    expect(percentAt(900, 100, 200)).toBe(100);
    expect(percentAt(150, 100, 0)).toBe(1);
  });
});
