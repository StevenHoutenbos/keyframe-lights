import { describe, expect, it } from "vitest";

import { deleteNote, selectedId, selectionNote, switcherOptions } from "../src/timeline-selection";
import type { GroupStatus, LightGroup, Timeline } from "../src/types";

const timeline = (id: string, name: string, weekdays: number[]): Timeline => ({ id, name, weekdays, keyframes: [] });

const group = {
  id: "bedroom",
  timelines: {
    on: timeline("on", "On", [0, 1, 2, 3, 4, 5, 6]),
    standby: timeline("standby", "Standby", []),
    draft: timeline("draft", "", []),
  },
} as unknown as LightGroup;

const status = (selected: string | null | undefined): GroupStatus => ({ selected_timeline_id: selected }) as GroupStatus;
const MONDAY = 0;

describe("switcherOptions", () => {
  it("lists Automatic first, then the Timelines, flagging the unsaved ones", () => {
    const saved = { on: group.timelines.on, standby: group.timelines.standby };
    expect(switcherOptions(group, saved)).toEqual([
      { id: null, label: "Automatic", saved: true },
      { id: "on", label: "On", saved: true },
      { id: "standby", label: "Standby", saved: true },
      { id: "draft", label: "Unnamed Timeline", saved: false },
    ]);
  });

  it("treats every Timeline as unsaved for a Light Group the backend does not know", () => {
    expect(switcherOptions(group, undefined).slice(1).every((o) => !o.saved)).toBe(true);
  });
});

describe("selectedId", () => {
  it("is null for Automatic, missing or old status", () => {
    expect(selectedId(undefined)).toBeNull();
    expect(selectedId(status(undefined))).toBeNull();
    expect(selectedId(status(null))).toBeNull();
    expect(selectedId(status("standby"))).toBe("standby");
  });
});

describe("selectionNote", () => {
  it("says nothing under Automatic", () => {
    expect(selectionNote(group, status(null), MONDAY)).toBeNull();
  });

  it("says which weekday Timeline a selection overrides", () => {
    const note = selectionNote(group, status("standby"), MONDAY);
    expect(note).toContain("“Standby” selected");
    expect(note).toContain("overrides Monday's weekday Timeline “On”");
    expect(note).toContain("until you choose Automatic");
  });

  it("notes a selection that matches the weekday Timeline", () => {
    expect(selectionNote(group, status("on"), MONDAY)).toContain("also Monday's weekday Timeline");
  });

  it("copes with a day no Timeline covers and with a Timeline missing from the draft", () => {
    const gappy = { ...group, timelines: { standby: group.timelines.standby } } as unknown as LightGroup;
    expect(selectionNote(gappy, status("standby"), MONDAY)).toContain("every day");
    expect(selectionNote(gappy, status("gone"), MONDAY)).toContain("A Timeline selected");
  });
});

describe("deleteNote", () => {
  it("warns only for the selected Timeline", () => {
    expect(deleteNote(status("standby"), "standby")).toContain("returns to Automatic");
    expect(deleteNote(status("standby"), "on")).toBeNull();
    expect(deleteNote(status(null), "standby")).toBeNull();
    expect(deleteNote(undefined, "standby")).toBeNull();
  });
});
