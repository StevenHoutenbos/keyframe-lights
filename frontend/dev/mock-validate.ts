/** A simplified stand-in for the backend's validation, for the mock. */
import { yearlySpan } from "../src/engine";
import type { Capabilities, LightGroup, Location, Timeline, ValidationIssue } from "../src/types";
import { formatClock, parseClock } from "../src/util";

const WEEKDAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

function issue(partial: Partial<ValidationIssue> & Pick<ValidationIssue, "code" | "message">): ValidationIssue {
  return {
    severity: "error",
    group_id: null,
    timeline_id: null,
    keyframe_ids: [],
    scene_id: null,
    entity_id: null,
    ...partial,
  };
}

export function validate(
  group: LightGroup,
  otherGroups: LightGroup[],
  loc: Location,
  year: number,
  capabilities: (entityId: string) => Capabilities,
  lightName: (entityId: string) => string,
): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const g = group.id;
  const timelines = Object.values(group.timelines);

  if (!timelines.length) issues.push(issue({ code: "weekday_gap", message: "The Light Group has no Timeline.", group_id: g }));
  const owners = new Map<number, Timeline[]>();
  for (const t of timelines) for (const d of t.weekdays) owners.set(d, [...(owners.get(d) ?? []), t]);
  const gaps = [0, 1, 2, 3, 4, 5, 6].filter((d) => !owners.has(d));
  if (timelines.length && gaps.length) {
    issues.push(
      issue({
        code: "weekday_gap",
        message: `No Timeline is assigned to ${gaps.map((d) => WEEKDAY_NAMES[d]).join(", ")}.`,
        group_id: g,
      }),
    );
  }
  for (const [d, ts] of owners) {
    if (ts.length > 1) {
      issues.push(
        issue({
          code: "weekday_overlap",
          message: `${WEEKDAY_NAMES[d]} is assigned to more than one Timeline (${ts.map((t) => t.name).join(", ")}).`,
          group_id: g,
        }),
      );
    }
  }

  for (const t of timelines) {
    if (!t.keyframes.length) {
      issues.push(issue({ code: "no_keyframes", message: `Timeline “${t.name}” has no keyframes.`, group_id: g, timeline_id: t.id }));
      continue;
    }
    const spans: ([number, number] | null)[] = [];
    t.keyframes.forEach((kf, i) => {
      const where = { group_id: g, timeline_id: t.id, keyframe_ids: [kf.id] };
      if (!group.scenes[kf.scene_id]) {
        issues.push(issue({ ...where, code: "unknown_scene", message: `Keyframe ${i + 1} in “${t.name}” uses a Scene that doesn’t exist.` }));
      }
      let invalid: string | null = null;
      if (kf.kind === "clock" && !kf.clock_time) invalid = "has no time";
      if (kf.kind === "solar") {
        if (!kf.sun) invalid = "has no Sun Event";
        else if (kf.sun.event === "elevation" && (kf.sun.elevation === null || !kf.sun.direction)) invalid = "needs an elevation and direction";
        else if (kf.sun.compression < 0 || kf.sun.compression > 100) invalid = "has a Compression outside 0–100%";
        else if (kf.sun.clamp) {
          const lo = parseClock(kf.sun.clamp.earliest);
          const hi = parseClock(kf.sun.clamp.latest);
          if (lo !== null && hi !== null && lo > hi) invalid = "has a Clamp Window whose earliest time is after its latest";
        }
      }
      if (invalid) issues.push(issue({ ...where, code: "invalid_keyframe", message: `Keyframe ${i + 1} in “${t.name}” ${invalid}.` }));
      spans.push(invalid ? null : yearlySpan(kf, year, loc));
    });
    for (let i = 1; i < t.keyframes.length; i++) {
      const a = spans[i - 1];
      const b = spans[i];
      if (!a || !b) continue;
      const ids = [t.keyframes[i - 1].id, t.keyframes[i].id];
      if (b[1] < a[0]) {
        issues.push(
          issue({
            code: "order",
            message: `Keyframes ${i} and ${i + 1} in “${t.name}” are out of order.`,
            group_id: g,
            timeline_id: t.id,
            keyframe_ids: ids,
          }),
        );
      } else if (b[0] <= a[1]) {
        issues.push(
          issue({
            code: "overlap",
            message: `The Yearly Spans of keyframes ${i} (${formatClock(a[0])}–${formatClock(a[1])}) and ${i + 1} (${formatClock(b[0])}–${formatClock(
              b[1],
            )}) in “${t.name}” overlap. Reduce Compression or add a Clamp Window.`,
            group_id: g,
            timeline_id: t.id,
            keyframe_ids: ids,
          }),
        );
      }
    }
  }

  for (const scene of Object.values(group.scenes)) {
    for (const [entityId, s] of Object.entries(scene.lights)) {
      if (!group.lights.includes(entityId)) continue;
      const caps = capabilities(entityId);
      const what = s.rgb_color && !caps.color ? "a colour" : s.color_temp_kelvin !== null && !caps.color_temp ? "a colour temperature" : null;
      if (what) {
        issues.push(
          issue({
            code: "unsupported_setting",
            severity: "warning",
            message: `Scene “${scene.name}” gives ${lightName(entityId)} ${what}, which it doesn’t support; it will be ignored.`,
            group_id: g,
            scene_id: scene.id,
            entity_id: entityId,
          }),
        );
      }
    }
  }

  for (const entityId of group.lights) {
    const other = otherGroups.find((o) => o.id !== g && o.lights.includes(entityId));
    if (other) {
      issues.push(
        issue({
          code: "light_in_two_groups",
          message: `${lightName(entityId)} is already in Light Group “${other.name}”.`,
          group_id: g,
          entity_id: entityId,
        }),
      );
    }
  }
  return issues;
}
