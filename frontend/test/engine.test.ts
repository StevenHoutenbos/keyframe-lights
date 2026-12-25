import { describe, expect, it } from "vitest";

import { evaluate } from "../src/engine";
import type { Capabilities, EvaluateResponse, LightGroup, Location } from "../src/types";
import { parseClock } from "../src/util";
import fixture from "./fixtures/evaluate.json";

// Answers of the Python engine (`keyframe_lights/evaluate`). The browser's engine has to draw the same day, or the
// picture jumps when Home Assistant's answer replaces the browser's.
const { location, capabilities, cases } = fixture as unknown as {
  location: Location;
  capabilities: Record<string, Capabilities>;
  cases: { group: LightGroup; timeline_id: string; date: string; result: EvaluateResponse }[];
};

describe.each(cases)("$group.name on $date", ({ group, timeline_id, date, result }) => {
  const mine = evaluate(group, group.timelines[timeline_id], date, 60, location, (id) => capabilities[id]);

  it("places the keyframes within a minute", () => {
    const times = (k: EvaluateResponse["keyframes"][number]) => [k.at, k.span.earliest, k.span.latest].map((t) => parseClock(t)!);
    expect(mine.keyframes.map((k) => [k.keyframe_id, k.pinned])).toEqual(result.keyframes.map((k) => [k.keyframe_id, k.pinned]));
    result.keyframes.forEach((k, i) => times(k).forEach((t, j) => expect(Math.abs(times(mine.keyframes[i])[j] - t)).toBeLessThanOrEqual(1)));
  });

  it("gives every light the same look", () => {
    result.samples.forEach((sample, i) => {
      for (const [id, want] of Object.entries(sample.lights)) {
        const got = mine.samples[i].lights[id];
        const at = `${id} at minute ${sample.minute}`;
        expect(got.on, at).toBe(want.on);
        expect(Math.abs((got.brightness ?? 0) - (want.brightness ?? 0)), at).toBeLessThan(1);
        want.display_rgb.forEach((c, j) => expect(Math.abs(got.display_rgb[j] - c), at).toBeLessThanOrEqual(3));
      }
    });
  });
});
