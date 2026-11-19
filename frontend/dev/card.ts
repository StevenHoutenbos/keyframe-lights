/**
 * Mounts the real <keyframe-lights-card> against a fake `hass`: six Light Groups in the states the
 * card has to show. Services change the fake states like the integration would; nothing talks to
 * Home Assistant.   npm run dev  ->  http://localhost:5173/dev/card.html
 */
import "../src/card";
import type { CardHass, EntityState } from "../src/card/card-model";

/** Stand-in for Home Assistant's own <ha-card>. */
customElements.define(
  "ha-card",
  class extends HTMLElement {
    constructor() {
      super();
      this.attachShadow({ mode: "open" }).innerHTML = `<style>
        :host { display: block; background: var(--ha-card-background, var(--card-background-color)); border-radius: var(--ha-card-border-radius, 12px);
          box-shadow: var(--ha-card-box-shadow); border: 1px solid var(--ha-card-border-color, transparent); color: var(--primary-text-color); }
      </style><slot></slot>`;
    }
  },
);

const TIMELINES = ["Automatic", "Workday", "Evening", "Weekend", "Movie night"];
const at = (hhmm: string) => `${new Date().toISOString().slice(0, 10)}T${hhmm}:00+01:00`;

interface Group {
  id: string;
  name: string;
  on: boolean;
  brightness: number; // %
  dimmer: number;
  hold: null | { source: string; name?: string; at: string };
  auto: string;
  selected: string | null;
  next: [string, string];
}

const initial = (): Group[] => [
  { id: "living_room", name: "Living room", on: true, brightness: 72, dimmer: 0, hold: null, auto: "Evening", selected: null, next: ["22:00", "Wind down"] },
  { id: "kitchen", name: "Kitchen", on: true, brightness: 55, dimmer: -0.35, hold: null, auto: "Workday", selected: null, next: ["18:30", "Dinner"] },
  { id: "bedroom", name: "Bedroom", on: true, brightness: 40, dimmer: 0, hold: { source: "automation", at: "11:26" }, auto: "Evening", selected: "Movie night", next: ["23:00", "Night"] },
  { id: "hallway", name: "Hallway", on: true, brightness: 60, dimmer: 0, hold: { source: "user", name: "Steven", at: "07:02" }, auto: "Workday", selected: null, next: ["08:30", "Day"] },
  { id: "study", name: "Study", on: true, brightness: 94, dimmer: 0.4, hold: null, auto: "Workday", selected: null, next: ["17:00", "Evening"] },
  { id: "porch", name: "Porch", on: false, brightness: 0, dimmer: 0, hold: null, auto: "Evening", selected: null, next: ["", ""] },
];

let groups = initial();
const hass: CardHass & { entities: NonNullable<CardHass["entities"]> } = {
  states: {},
  entities: {},
  config: { time_zone: "Europe/Amsterdam" },
  locale: { language: "en", time_format: "24" },
  callService: (domain, service, data = {}) => {
    const group = groups.find((g) => data.entity_id === `light.${g.id}` || data.entity_id === `select.${g.id}_timeline_selection`)!;
    console.info("[mock] service", `${domain}.${service}`, data);
    if (domain === "light" && service === "toggle") {
      group.on = !group.on;
      group.hold = null;
      if (group.on && !group.brightness) group.brightness = 60;
    } else if (domain === "light" && service === "turn_on") {
      group.on = true;
      group.hold = null;
      const pct = Number(data.brightness_pct);
      group.brightness = pct;
      group.dimmer = Math.abs(pct - 70) <= 2 ? 0 : (pct - 70) / (pct > 70 ? 30 : 70);
    } else if (domain === "keyframe_lights" && service === "reset") {
      group.hold = null;
      group.dimmer = 0;
      group.brightness = group.on ? 70 : 0;
    } else if (domain === "select" && service === "select_option") {
      group.selected = data.option === "Automatic" ? null : String(data.option);
      group.hold = null;
      group.dimmer = 0;
    }
    publish();
  },
};

function publish() {
  const states: Record<string, EntityState> = {};
  for (const g of groups) {
    states[`light.${g.id}`] = {
      entity_id: `light.${g.id}`,
      state: g.on ? "on" : "off",
      attributes: {
        friendly_name: g.name,
        brightness: g.on ? Math.round((g.brightness / 100) * 255) : null,
        active_timeline_name: g.selected ?? g.auto,
        selected_timeline: g.selected,
        dimmer_position: g.dimmer,
        manual_hold: g.hold !== null,
        held_lights: [],
        manual_hold_source: g.hold?.source ?? null,
        manual_hold_source_name: g.hold?.name ?? null,
        manual_hold_at: g.hold ? at(g.hold.at) : null,
        manual_hold_cause: g.hold ? `${g.name} changed by ${g.hold.source} at ${g.hold.at}` : null,
        next_keyframe_at: g.next[0] ? at(g.next[0]) : null,
        next_keyframe_scene: g.next[1] || null,
      },
    };
    states[`select.${g.id}_timeline_selection`] = {
      entity_id: `select.${g.id}_timeline_selection`,
      state: g.selected ?? "Automatic",
      attributes: { options: TIMELINES },
    };
    hass.entities[`light.${g.id}`] = { entity_id: `light.${g.id}`, device_id: g.id, platform: "keyframe_lights" };
    hass.entities[`select.${g.id}_timeline_selection`] = {
      entity_id: `select.${g.id}_timeline_selection`,
      device_id: g.id,
      platform: "keyframe_lights",
      translation_key: "timeline_selection",
    };
  }
  hass.states = states;
  for (const card of document.querySelectorAll<HTMLElement & { hass?: CardHass }>("keyframe-lights-card")) {
    card.hass = { ...hass };
  }
}

const grid = document.getElementById("grid")!;
for (const g of groups) {
  const card = document.createElement("keyframe-lights-card") as HTMLElement & { setConfig(c: unknown): void };
  card.setConfig({ type: "custom:keyframe-lights-card", entity: `light.${g.id}` });
  grid.append(card);
}
publish();

const root = document.documentElement;
const themeBtn = document.getElementById("theme") as HTMLButtonElement;
const setTheme = (dark: boolean) => {
  root.dataset.theme = dark ? "dark" : "light";
  themeBtn.textContent = dark ? "Light" : "Dark";
};
setTheme(new URLSearchParams(location.search).get("theme") === "dark");
themeBtn.addEventListener("click", () => setTheme(root.dataset.theme !== "dark"));
document.getElementById("reset")!.addEventListener("click", () => {
  groups = initial();
  publish();
});
