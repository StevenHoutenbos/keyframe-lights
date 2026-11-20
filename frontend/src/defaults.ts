/** Factories for new model objects created in the panel. */

import type { Keyframe, LightGroup, Scene, SunSpec, Timeline, Transition } from "./types";
import { newId } from "./util";

export function newTransition(): Transition {
  return { kind: "blend", fade_minutes: 10, easing: { preset: "linear", bezier: null } };
}

export function newScene(name: string): Scene {
  return { id: newId(), name, default: { on: true, brightness: 80, color_temp_kelvin: null, rgb_color: null }, lights: {} };
}

export function newSunSpec(): SunSpec {
  return { event: "sunset", elevation: null, direction: null, offset_minutes: 0, compression: 100, clamp: null };
}

export function newClockKeyframe(sceneId: string, clockTime: string): Keyframe {
  return {
    id: newId(),
    scene_id: sceneId,
    kind: "clock",
    clock_time: clockTime,
    sun: null,
    transition: newTransition(),
    auto_on: false,
    reset_dimmer: false,
  };
}

export function newSolarKeyframe(sceneId: string): Keyframe {
  return {
    id: newId(),
    scene_id: sceneId,
    kind: "solar",
    clock_time: null,
    sun: newSunSpec(),
    transition: newTransition(),
    auto_on: false,
    reset_dimmer: false,
  };
}

export function newTimeline(name: string, weekdays: number[]): Timeline {
  return { id: newId(), name, weekdays, keyframes: [] };
}

/** A new Light Group with two starter Scenes and an every-day Timeline. */
export function newGroup(name: string): LightGroup {
  const day: Scene = {
    id: newId(),
    name: "Day",
    default: { on: true, brightness: 100, color_temp_kelvin: 4000, rgb_color: null },
    lights: {},
  };
  const evening: Scene = {
    id: newId(),
    name: "Evening",
    default: { on: true, brightness: 45, color_temp_kelvin: 2700, rgb_color: null },
    lights: {},
  };
  const timeline = newTimeline("Every day", [0, 1, 2, 3, 4, 5, 6]);
  timeline.keyframes = [newClockKeyframe(day.id, "07:00"), newClockKeyframe(evening.id, "20:00")];
  return {
    id: newId(),
    name,
    lights: [],
    hold_policy: "hold_group",
    hold_release_minutes: 0,
    boost_color: "timeline",
    update_interval_s: 30,
    scenes: { [day.id]: day, [evening.id]: evening },
    timelines: { [timeline.id]: timeline },
    dimmer_responses: {},
    light_options: {},
  };
}
