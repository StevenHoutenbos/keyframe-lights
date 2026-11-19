import type { GroupStatus, LightGroup, Timeline } from "./types";
import { fire, WEEKDAYS_LONG } from "./util";

export interface SelectTimelineDetail {
  groupId: string;
  /** null = Automatic: follow the weekday assignment. */
  timelineId: string | null;
  /** Also switch the Light Group on (only offered while it is off). */
  turnOn: boolean;
}

/** Ask the panel root to select a Timeline (`timeline/select`). */
export function requestSelectTimeline(el: EventTarget, detail: SelectTimelineDetail) {
  fire<SelectTimelineDetail>(el, "kl-select-timeline", detail);
}

export interface SwitcherOption {
  /** null = Automatic. */
  id: string | null;
  label: string;
  /** Known to the backend; a Timeline that only exists in the draft cannot be selected yet. */
  saved: boolean;
}

export function timelineLabel(timeline: Timeline): string {
  return timeline.name || "Unnamed Timeline";
}

/** Automatic, then every Timeline of the draft group. `saved` are the Timelines of the saved group, if any. */
export function switcherOptions(group: LightGroup, saved: Record<string, Timeline> | undefined): SwitcherOption[] {
  return [
    { id: null, label: "Automatic", saved: true },
    ...Object.values(group.timelines).map((t) => ({ id: t.id, label: timelineLabel(t), saved: !!saved?.[t.id] })),
  ];
}

/** The selected Timeline's id, or null for Automatic. */
export function selectedId(status: GroupStatus | undefined): string | null {
  return status?.selected_timeline_id ?? null;
}

/**
 * What the badge says while a Timeline is selected, or null for Automatic. `weekday` is today's,
 * 0 = Monday, in the home's time zone.
 */
export function selectionNote(group: LightGroup, status: GroupStatus | undefined, weekday: number): string | null {
  const id = selectedId(status);
  if (id === null) return null;
  const selected = group.timelines[id];
  const name = selected ? `“${timelineLabel(selected)}”` : "A Timeline";
  const day = WEEKDAYS_LONG[weekday];
  const assigned = Object.values(group.timelines).find((t) => t.weekdays.includes(weekday));
  if (!assigned) return `${name} selected: it drives the Light Group every day until you choose Automatic.`;
  if (assigned.id === id) {
    return `${name} selected (also ${day}'s weekday Timeline): it stays on every day until you choose Automatic.`;
  }
  return `${name} selected (overrides ${day}'s weekday Timeline “${timelineLabel(assigned)}”): it stays until you choose Automatic.`;
}

/** Extra line for the delete confirmation when the Timeline is the selected one. */
export function deleteNote(status: GroupStatus | undefined, timelineId: string): string | null {
  return selectedId(status) === timelineId
    ? "It is currently selected: the Light Group returns to Automatic once you save."
    : null;
}
