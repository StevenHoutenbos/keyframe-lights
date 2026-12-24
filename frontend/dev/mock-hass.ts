/**
 * A fake `hass` object implementing the keyframe_lights WebSocket commands
 * against in-memory sample data. Never talks to a real Home Assistant.
 */

import type {
  Capabilities,
  Config,
  GroupStatus,
  HomeAssistant,
  LightGroup,
  LightInfo,
  LightSetting,
  ManualChangeRecord,
  PlayEvent,
  Scene,
  StatusMap,
  Unsubscribe,
} from "../src/types";
import { NO_CAPABILITIES, nowInZone, weekdayOf } from "../src/util";
import { EvaluationFailed, evaluate, resolveKeyframes } from "../src/engine";
import { validate } from "./mock-validate";
import { LIGHTS, LOCATION, sampleConfig, sampleManualChanges } from "./sample-data";

interface WsError {
  code: string;
  message: string;
}

const wsError = (code: string, message: string): WsError => ({ code, message });
const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

export interface MockOptions {
  /** Extra latency per command in ms. */
  latency?: number;
  log?: boolean;
  /** Start without Light Groups. */
  empty?: boolean;
}

export function createMockHass(options: MockOptions = {}): HomeAssistant & { mock: MockBackend } {
  const backend = new MockBackend(options);
  return {
    language: navigator.language || "en",
    locale: { language: navigator.language || "en" },
    themes: { darkMode: matchMedia("(prefers-color-scheme: dark)").matches },
    config: { time_zone: LOCATION.time_zone },
    areas: { hallway: { area_id: "hallway", name: "Hallway" }, office: { area_id: "office", name: "Office" } },
    devices: {},
    entities: {
      "light.hallway": { entity_id: "light.hallway", area_id: "hallway" },
      "light.office_desk": { entity_id: "light.office_desk", area_id: "office" },
    },
    connection: {
      sendMessagePromise: <T>(msg: Record<string, unknown>) => backend.handle(msg) as Promise<T>,
      subscribeMessage: <T>(cb: (ev: T) => void, msg: Record<string, unknown>) =>
        backend.subscribe(msg, cb as (ev: unknown) => void),
    },
    mock: backend,
  };
}

export class MockBackend {
  config: Config;
  private listeners = new Set<(ev: unknown) => void>();
  private timer?: number;
  /** Running Previews per Light Group (the mock only pretends to drive lights). */
  private previews = new Map<string, { kind: "scene" | "play"; stop: () => void }>();
  /** Fake current light states, used by capture and status. */
  private states = new Map<string, LightSetting>();
  /** Manual Holds: the record that put the group on Hold Group, and the held lights (Hold Light). */
  private groupHold = new Map<string, ManualChangeRecord>();
  private lightHolds = new Map<string, Map<string, ManualChangeRecord>>();
  /** Timelines selected as the Active Timeline; missing = Automatic. */
  private selected = new Map<string, string>();
  /** Last Manual Changes per Light Group, newest first. */
  private manualChanges = new Map<string, ManualChangeRecord[]>();

  constructor(private options: MockOptions) {
    this.config = options.empty ? { version: 1, groups: {} } : sampleConfig();
    for (const l of LIGHTS) {
      const c = l.capabilities;
      this.states.set(l.entity_id, {
        on: l.state === "on",
        brightness: l.state === "on" ? 40 + Math.round(Math.random() * 60) : null,
        color_temp_kelvin: c.color_temp && !c.color ? 2700 + Math.round(Math.random() * 15) * 100 : null,
        rgb_color: c.color ? [255, 120 + Math.round(Math.random() * 100), 60] : null,
      });
    }
    for (const [groupId, records] of Object.entries(sampleManualChanges())) {
      this.manualChanges.set(groupId, records);
      const current = records[0];
      if (current?.policy === "hold_group") this.groupHold.set(groupId, current);
      if (current?.policy === "hold_light") this.lightHolds.set(groupId, new Map([[current.entity_id, current]]));
    }
  }

  /**
   * Pretend something outside Keyframe Lights changed a light (console:
   * `mock.manualChange("light.living_floor_lamp", "device")`). The group's Hold Policy decides what happens.
   */
  manualChange(entityId: string, source: ManualChangeRecord["source"] = "user") {
    const group = Object.values(this.config.groups).find((g) => g.lights.includes(entityId));
    if (!group) throw new Error(`${entityId} is not in a Light Group`);
    const names: Record<string, [string | null, string | null, string | null]> = {
      user: ["Steven", "person.steven", "light.turn_on"],
      automation: ["Movie night", "automation.movie_night", "light.turn_on"],
      script: ["Bedtime", "script.bedtime", "light.turn_off"],
      service: [null, null, "light.turn_on"],
      device: ["Hue Dimmer Remote", null, null],
    };
    const [sourceName, sourceEntity, service] = names[source] ?? [null, null, null];
    const light = this.lightName(entityId);
    const rec: ManualChangeRecord = {
      entity_id: entityId,
      light_name: light,
      at: new Date().toISOString(),
      policy: group.hold_policy,
      source,
      source_name: sourceName,
      source_entity_id: sourceEntity,
      service,
      context_id: Math.random().toString(16).slice(2, 28),
      expected: { on: true, brightness: 55, color_temp_kelvin: 2700, rgb_color: null },
      observed: { on: true, brightness: 100, color_temp_kelvin: 4000, rgb_color: null },
      in_flight: false,
      summary: `${light} was changed by ${sourceName ?? source}.`,
    };
    this.manualChanges.set(group.id, [rec, ...(this.manualChanges.get(group.id) ?? [])].slice(0, 10));
    if (group.hold_policy === "hold_group" && !this.groupHold.has(group.id)) this.groupHold.set(group.id, rec);
    if (group.hold_policy === "hold_light") {
      const held = this.lightHolds.get(group.id) ?? new Map<string, ManualChangeRecord>();
      if (!held.has(entityId)) held.set(entityId, rec);
      this.lightHolds.set(group.id, held);
    }
    this.emitStatus();
  }

  private releaseHold(groupId: string, entityId: string | undefined) {
    const group = this.config.groups[groupId];
    if (!group) throw wsError("not_found", `Unknown Light Group ${groupId}`);
    if (entityId) {
      const held = this.lightHolds.get(groupId);
      if (!held?.has(entityId)) throw wsError("not_found", `${entityId} is not on Manual Hold`);
      held.delete(entityId);
      console.info(`[mock lights] ${group.name}: released ${entityId}; it follows the Timeline again`);
    } else {
      this.groupHold.delete(groupId);
      this.lightHolds.delete(groupId);
      console.info(`[mock lights] ${group.name}: Manual Hold released; the Timeline drives every light again`);
    }
    this.emitStatus();
  }

  private capabilities = (entityId: string): Capabilities =>
    LIGHTS.find((l) => l.entity_id === entityId)?.capabilities ?? NO_CAPABILITIES;

  private lightName = (entityId: string) => LIGHTS.find((l) => l.entity_id === entityId)?.name ?? entityId;

  private parseGroup(msg: Record<string, unknown>): LightGroup {
    const g = msg.group as LightGroup | undefined;
    if (!g || typeof g !== "object" || typeof g.id !== "string" || typeof g.name !== "string") {
      throw wsError("invalid_format", "Invalid Light Group");
    }
    return structuredClone(g);
  }

  private validateGroup(group: LightGroup) {
    const others = Object.values(this.config.groups).filter((o) => o.id !== group.id);
    const year = Number(nowInZone(LOCATION.time_zone).date.slice(0, 4));
    return validate(group, others, LOCATION, year, this.capabilities, this.lightName);
  }

  async handle(msg: Record<string, unknown>): Promise<unknown> {
    await delay((this.options.latency ?? 120) * (0.6 + Math.random() * 0.8));
    const result = this.dispatch(msg);
    if (this.options.log) console.debug("[mock ws]", msg.type, msg, "→", result);
    return structuredClone(result);
  }

  private dispatch(msg: Record<string, unknown>): unknown {
    switch (msg.type) {
      case "keyframe_lights/config":
        return { config: this.config, location: LOCATION };

      case "keyframe_lights/lights": {
        const lights: LightInfo[] = LIGHTS.map((l) => ({
          ...l,
          group_id: Object.values(this.config.groups).find((g) => g.lights.includes(l.entity_id))?.id ?? null,
        }));
        return { lights };
      }

      case "keyframe_lights/validate":
        return { issues: this.validateGroup(this.parseGroup(msg)) };

      case "keyframe_lights/group/save": {
        const group = this.parseGroup(msg);
        const issues = this.validateGroup(group);
        const saved = !issues.some((i) => i.severity === "error");
        if (saved) {
          this.config = { ...this.config, groups: { ...this.config.groups, [group.id]: group } };
          this.emitStatus();
        }
        return { saved, issues };
      }

      case "keyframe_lights/group/delete": {
        const id = msg.group_id as string;
        if (!this.config.groups[id]) throw wsError("not_found", `Unknown Light Group ${id}`);
        const groups = { ...this.config.groups };
        delete groups[id];
        this.config = { ...this.config, groups };
        this.emitStatus();
        return {};
      }

      case "keyframe_lights/evaluate": {
        const group = this.parseGroup(msg);
        const date = String(msg.date ?? "");
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw wsError("invalid_format", `Invalid date ${date}`);
        const timeline = group.timelines[String(msg.timeline_id)];
        if (!timeline) throw wsError("not_found", `Unknown Timeline ${String(msg.timeline_id)}`);
        try {
          return evaluate(group, timeline, date, Number(msg.step_minutes ?? 5), LOCATION, this.capabilities);
        } catch (err) {
          if (err instanceof EvaluationFailed) throw wsError("evaluation_failed", err.message);
          throw err;
        }
      }

      case "keyframe_lights/capture": {
        const ids = (msg.entity_ids as string[]) ?? [];
        const lights: Record<string, LightSetting> = {};
        for (const id of ids) {
          const s = this.states.get(id);
          if (s) lights[id] = s;
        }
        return { lights };
      }

      case "keyframe_lights/preview/scene": {
        const group = this.parseGroup(msg);
        const scene = msg.scene as Scene | undefined;
        if (!scene || typeof scene !== "object" || typeof scene.id !== "string") throw wsError("invalid_format", "Invalid Scene");
        // Each call restarts the 120 s idle stop.
        const current = this.previews.get(group.id);
        if (current?.kind === "scene") current.stop();
        else this.stopPreview(group.id, false);
        const timer = window.setTimeout(() => this.stopPreview(group.id), 120_000);
        this.previews.set(group.id, { kind: "scene", stop: () => window.clearTimeout(timer) });
        if (current?.kind !== "scene") this.emitStatus();
        console.info(`[mock lights] ${group.name}: showing Scene “${scene.name}”`, scene);
        return {};
      }

      case "keyframe_lights/timeline/select": {
        const id = String(msg.group_id);
        if (msg.timeline_id === null) this.selected.delete(id);
        else if (this.config.groups[id]?.timelines[String(msg.timeline_id)]) this.selected.set(id, String(msg.timeline_id));
        else throw wsError("not_found", `Unknown Timeline ${String(msg.timeline_id)}`);
        this.groupHold.delete(id);
        this.lightHolds.delete(id);
        this.emitStatus();
        return {};
      }

      case "keyframe_lights/hold/release":
        this.releaseHold(String(msg.group_id), typeof msg.entity_id === "string" ? msg.entity_id : undefined);
        return {};

      case "keyframe_lights/preview/stop":
        this.stopPreview(String(msg.group_id));
        return {};

      default:
        throw wsError("unknown_command", `Unknown command ${String(msg.type)}`);
    }
  }

  private startPreview(groupId: string, kind: "scene" | "play", stop: () => void) {
    this.stopPreview(groupId, false);
    this.previews.set(groupId, { kind, stop });
    this.emitStatus();
  }

  private stopPreview(groupId: string, emit = true) {
    const p = this.previews.get(groupId);
    if (!p) return;
    p.stop();
    this.previews.delete(groupId);
    console.info(`[mock lights] ${groupId}: Preview ended (${p.kind}); the Timeline takes over`);
    if (emit) this.emitStatus();
  }

  /** `preview/play`: tick the simulated clock from start_minute through 24 h in duration_s. */
  private async subscribePlay(msg: Record<string, unknown>, cb: (ev: PlayEvent) => void): Promise<Unsubscribe> {
    await delay((this.options.latency ?? 120) * (0.6 + Math.random() * 0.8));
    const group = this.parseGroup(msg);
    const date = String(msg.date ?? "");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw wsError("invalid_format", `Invalid date ${date}`);
    if (!group.timelines[String(msg.timeline_id)]) throw wsError("not_found", `Unknown Timeline ${String(msg.timeline_id)}`);
    const startMinute = Number(msg.start_minute ?? 240);
    const durationMs = Number(msg.duration_s ?? 60) * 1000;
    const started = performance.now();
    let interval: number | undefined;
    const end = () => window.clearInterval(interval);
    this.startPreview(group.id, "play", end);
    console.info(`[mock lights] ${group.name}: playing ${date} from ${startMinute} min over ${durationMs / 1000} s`);
    const tick = () => {
      const t = Math.min(1, (performance.now() - started) / durationMs);
      const abs = startMinute + t * 1440;
      if (t >= 1) {
        cb({ done: true });
        if (this.previews.get(group.id)?.stop === end) this.stopPreview(group.id);
        else end();
        return;
      }
      cb({ minute: Math.floor(abs) % 1440, day_offset: abs >= 1440 ? 1 : 0, done: false });
    };
    tick();
    interval = window.setInterval(tick, 250);
    return () => {
      if (this.previews.get(group.id)?.stop === end) this.stopPreview(group.id);
      else end();
    };
  }

  async subscribe(msg: Record<string, unknown>, cb: (ev: unknown) => void): Promise<Unsubscribe> {
    if (msg.type === "keyframe_lights/preview/play") return this.subscribePlay(msg, cb);
    if (msg.type !== "keyframe_lights/status/subscribe") throw wsError("unknown_command", `Unknown command ${String(msg.type)}`);
    await delay(80);
    this.listeners.add(cb);
    cb({ status: this.status() });
    if (!this.timer) this.timer = window.setInterval(() => this.emitStatus(), 15_000);
    return async () => {
      this.listeners.delete(cb);
      if (!this.listeners.size) {
        window.clearInterval(this.timer);
        this.timer = undefined;
      }
    };
  }

  emitStatus() {
    const status = this.status();
    for (const l of this.listeners) l(structuredClone({ status }));
  }

  status(): StatusMap {
    const now = nowInZone(LOCATION.time_zone);
    const wd = weekdayOf(now.date);
    const out: StatusMap = {};
    for (const group of Object.values(this.config.groups)) {
      const selected = this.selected.get(group.id) ?? null;
      const timeline =
        (selected ? group.timelines[selected] : Object.values(group.timelines).find((t) => t.weekdays.includes(wd))) ?? null;
      let prev: string | null = null;
      let next: string | null = null;
      if (timeline) {
        const placed = resolveKeyframes(timeline, now.date, LOCATION);
        const before = placed.filter((p) => p.minute <= now.minute);
        prev = (before[before.length - 1] ?? placed[placed.length - 1])?.kf.id ?? null;
        next = (placed.find((p) => p.minute > now.minute) ?? placed[0])?.kf.id ?? null;
      }
      const isOn = group.id !== "toilet" || now.minute > 6 * 60;
      const st: GroupStatus = {
        is_on: isOn,
        paused: false,
        dimmer_position: 0,
        displayed_brightness: isOn ? 62 : null,
        manual_hold: { group: this.groupHold.has(group.id), lights: [...(this.lightHolds.get(group.id)?.keys() ?? [])] },
        active_timeline_id: timeline?.id ?? null,
        selected_timeline_id: selected,
        previous_keyframe_id: prev,
        next_keyframe_id: next,
        previewing: this.previews.has(group.id),
        hold_cause: this.groupHold.get(group.id) ?? null,
        held_light_causes: Object.fromEntries(this.lightHolds.get(group.id) ?? []),
        manual_changes: this.manualChanges.get(group.id) ?? [],
      };
      out[group.id] = st;
    }
    return out;
  }
}
