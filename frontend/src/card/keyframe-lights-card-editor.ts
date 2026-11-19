import { LitElement, html, nothing } from "lit";
import { property, state } from "lit/decorators.js";

import type { CardConfig } from "./card-model";

const SCHEMA = [
  {
    name: "entity",
    required: true,
    selector: { entity: { domain: "light", integration: "keyframe_lights" } },
  },
  { name: "name", selector: { text: {} } },
  {
    name: "timeline_entity",
    selector: { entity: { domain: "select", integration: "keyframe_lights" } },
  },
];

const LABELS: Record<string, string> = {
  entity: "Light Group (Group Light)",
  name: "Name",
  timeline_entity: "Timeline selection (found automatically when empty)",
};

/** Visual editor for the card, built on Home Assistant's own `ha-form`. */
export class KeyframeLightsCardEditor extends LitElement {
  @property({ attribute: false }) hass?: unknown;
  @state() private _config?: CardConfig;

  setConfig(config: CardConfig) {
    this._config = config;
  }

  private _changed(ev: CustomEvent<{ value: CardConfig }>) {
    ev.stopPropagation();
    const value = { ...ev.detail.value };
    for (const key of ["name", "timeline_entity"] as const) if (!value[key]) delete value[key];
    this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: value }, bubbles: true, composed: true }));
  }

  protected override render() {
    if (!this.hass || !this._config) return nothing;
    return html`<ha-form
      .hass=${this.hass}
      .data=${this._config}
      .schema=${SCHEMA}
      .computeLabel=${(item: { name: string }) => LABELS[item.name] ?? item.name}
      @value-changed=${this._changed}
    ></ha-form>`;
  }
}
