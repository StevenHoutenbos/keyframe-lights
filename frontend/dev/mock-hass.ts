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
  StatusMap,
  Unsubscribe,
} from "../src/types";
import { NO_CAPABILITIES, nowInZone, weekdayOf } from "../src/util";
import { EvaluationFailed, evaluate, resolveKeyframes, validate } from "./mock-engine";
import { LIGHTS, LOCATION, sampleConfig } from "./sample-data";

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
}

export function createMockHass(options: MockOptions = {}): HomeAssistant & { mock: MockBackend } {
  const backend = new MockBackend(options);
  return {
    language: navigator.language || "en",
    locale: { language: navigator.language || "en" },
    themes: { darkMode: matchMedia("(prefers-color-scheme: dark)").matches },
    config: { time_zone: LOCATION.time_zone },
    connection: {
      sendMessagePromise: <T>(msg: Record<string, unknown>) => backend.handle(msg) as Promise<T>,
      subscribeMessage: <T>(cb: (ev: T) => void, msg: Record<string, unknown>) =>
        backend.subscribe(msg, cb as (ev: unknown) => void),
    },
    mock: backend,
  };
}

export class MockBackend {
  config: Config = sampleConfig();
  private listeners = new Set<(ev: unknown) => void>();
  private timer?: number;
  /** Fake current light states, used by capture and status. */
  private states = new Map<string, LightSetting>();

  constructor(private options: MockOptions) {
    for (const l of LIGHTS) {
      const c = l.capabilities;
      this.states.set(l.entity_id, {
        on: l.state === "on",
        brightness: l.state === "on" ? 40 + Math.round(Math.random() * 60) : null,
        color_temp_kelvin: c.color_temp && !c.color ? 2700 + Math.round(Math.random() * 15) * 100 : null,
        rgb_color: c.color ? [255, 120 + Math.round(Math.random() * 100), 60] : null,
      });
    }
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

      default:
        throw wsError("unknown_command", `Unknown command ${String(msg.type)}`);
    }
  }

  async subscribe(msg: Record<string, unknown>, cb: (ev: unknown) => void): Promise<Unsubscribe> {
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
      const timeline = Object.values(group.timelines).find((t) => t.weekdays.includes(wd)) ?? null;
      let prev: string | null = null;
      let next: string | null = null;
      if (timeline) {
        const placed = resolveKeyframes(timeline, now.date, LOCATION);
        const before = placed.filter((p) => p.minute <= now.minute);
        prev = (before[before.length - 1] ?? placed[placed.length - 1])?.kf.id ?? null;
        next = (placed.find((p) => p.minute > now.minute) ?? placed[0])?.kf.id ?? null;
      }
      const isOn = group.id !== "kitchen" || now.minute > 6 * 60;
      const st: GroupStatus = {
        is_on: isOn,
        paused: false,
        dimmer_position: 0,
        displayed_brightness: isOn ? 62 : null,
        manual_hold: { group: false, lights: group.id === "kitchen" ? ["light.kitchen_pendant"] : [] },
        active_timeline_id: timeline?.id ?? null,
        previous_keyframe_id: prev,
        next_keyframe_id: next,
        previewing: false,
      };
      out[group.id] = st;
    }
    return out;
  }
}
