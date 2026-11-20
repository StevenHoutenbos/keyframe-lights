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

describe("Scene Override", () => {
  const NOW = Date.parse("2026-11-19T21:00:00+01:00");
  const until = (minutes: number) => new Date(NOW + minutes * 60_000).toISOString();
  const override = (attributes: Record<string, unknown>, state = "on") =>
    cardView(hassWith([light(state, attributes)]), config, NOW)!;

  it("shows the Scene, its time left and the amber status line while it runs", () => {
    const view = override({ scene_override: "Bright", scene_override_until: until(12), brightness: 255 });
    expect(view.override).toEqual({ scene: "Bright", timeLeft: "12 min left", endingSoon: false });
    expect(view.away).toBe(true);
    expect(view.status).toEqual([
      { text: "100%", tone: "muted" },
      { text: "Bright", tone: "hold", truncate: true },
      { text: "12 min left", tone: "hold" },
    ]);
  });

  it("rounds the time left up to whole minutes", () => {
    const left = (ms: number) =>
      override({ scene_override: "Bright", scene_override_until: new Date(NOW + ms).toISOString() }).override?.timeLeft;
    expect(left(60_000)).toBe("1 min left");
    expect(left(61_000)).toBe("2 min left");
    expect(left(11 * 60_000 + 1)).toBe("12 min left");
    expect(left(24 * 60 * 60_000)).toBe("1440 min left");
  });

  it("says < 1 min left in the last minute", () => {
    expect(override({ scene_override: "Bright", scene_override_until: new Date(NOW + 59_999).toISOString() }).override).toEqual({
      scene: "Bright",
      timeLeft: "< 1 min left",
      endingSoon: true,
    });
    expect(override({ scene_override: "Bright", scene_override_until: new Date(NOW + 1).toISOString() }).status[2].text).toBe(
      "< 1 min left",
    );
  });

  it("is not running without a Scene or without an end time", () => {
    expect(override({ scene_override: null, scene_override_until: until(5) }).override).toBeNull();
    expect(override({ scene_override: "Bright", scene_override_until: null }).override).toBeNull();
    expect(override({ scene_override: "Bright" }).override).toBeNull();
    expect(override({ scene_override: "Bright", scene_override_until: "not a time" }).override).toBeNull();
  });

  it("treats an expired end time as not running, even if the attributes are still there", () => {
    const view = override({ scene_override: "Bright", scene_override_until: until(-1), manual_hold: false });
    expect(view.override).toBeNull();
    expect(view.away).toBe(false);
    expect(view.status).toEqual([{ text: "72%", tone: "muted" }]);
    // Exactly at the end time the override is over.
    expect(override({ scene_override: "Bright", scene_override_until: new Date(NOW).toISOString() }).override).toBeNull();
  });

  it("shows the status line instead of a Manual Hold or dimmed text", () => {
    const view = override({
      scene_override: "Bright",
      scene_override_until: until(4),
      manual_hold: true,
      manual_hold_source: "user",
      manual_hold_source_name: "Steven",
      manual_hold_at: "2026-11-19T11:26:00+01:00",
      manual_hold_cause: "Hallway changed by Steven",
      dimmer_position: -0.4,
    });
    expect(view.status.map((part) => part.text)).toEqual(["72%", "Bright", "4 min left"]);
    expect(view.holdDetail).toBeUndefined();
  });

  it("is off, not running, when the Group Light is off or unavailable", () => {
    expect(override({ scene_override: "Bright", scene_override_until: until(5) }, "off").override).toBeNull();
    expect(override({ scene_override: "Bright", scene_override_until: until(5) }, "unavailable").override).toBeNull();
  });

  it("passes a very long Scene name through whole, for the card to clamp", () => {
    const longName = "Cooking with the extractor hood light and the under-cabinet strips at full brightness for the whole evening";
    const view = override({ scene_override: longName, scene_override_until: until(45) });
    expect(view.override?.scene).toBe(longName);
    expect(view.status[1]).toEqual({ text: longName, tone: "hold", truncate: true });
    expect(view.status[2]).toEqual({ text: "45 min left", tone: "hold" });
  });

  it("is not affected by the clock time or 12 h / 24 h settings", () => {
    const view = cardView(
      hassWith([light("on", { scene_override: "Bright", scene_override_until: until(90) })], {
        locale: { language: "en", time_format: "12" },
      }),
      config,
      NOW,
    )!;
    expect(view.override?.timeLeft).toBe("90 min left");
  });

  it("is null when no override is set", () => {
    expect(cardView(hassWith([light("on")]), config, NOW)!.override).toBeNull();
  });
});

describe("Manual Hold release", () => {
  const NOW = Date.parse("2026-11-19T21:00:00+01:00");
  const back = (seconds: number) => new Date(NOW + seconds * 1000).toISOString();
  const hold = (attributes: Record<string, unknown>) =>
    cardView(
      hassWith([
        light("on", {
          manual_hold: true,
          manual_hold_source: "user",
          manual_hold_source_name: "Steven",
          manual_hold_at: "2026-11-19T20:55:00+01:00",
          ...attributes,
        }),
      ]),
      config,
      NOW,
    )!;

  it("says who holds the group and when it comes back by itself", () => {
    const view = hold({ manual_hold_until: back(12 * 60) });
    expect(view.status[1]).toEqual({ text: "Held by Steven · back in 12 min", tone: "hold" });
  });

  it("rounds the time left up to whole minutes", () => {
    expect(hold({ manual_hold_until: back(11 * 60 + 1) }).status[1].text).toBe("Held by Steven · back in 12 min");
    expect(hold({ manual_hold_until: back(60) }).status[1].text).toBe("Held by Steven · back in 1 min");
  });

  it("shows < 1 min in the last minute, and once the release time has passed", () => {
    expect(hold({ manual_hold_until: back(59) }).status[1].text).toBe("Held by Steven · back in < 1 min");
    expect(hold({ manual_hold_until: back(-5) }).status[1].text).toBe("Held by Steven · back in < 1 min");
  });

  it("keeps the time of the hold when no release is set", () => {
    expect(hold({ manual_hold_until: null }).status[1].text).toBe("Held by Steven · 20:55");
  });

  it("applies to a held light (Hold Light) too", () => {
    const view = cardView(
      hassWith([
        light("on", {
          held_lights: ["light.a"],
          manual_hold: false,
          manual_hold_source: "device",
          manual_hold_until: back(5 * 60),
        }),
      ]),
      config,
      NOW,
    )!;
    expect(view.status[1]).toEqual({ text: "Held by device · back in 5 min", tone: "hold" });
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
