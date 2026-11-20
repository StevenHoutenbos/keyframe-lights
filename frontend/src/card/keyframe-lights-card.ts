import { LitElement, css, html, nothing, type PropertyValues } from "lit";
import { property, state } from "lit/decorators.js";

import { icon, mdiChevronDown, mdiClockOutline, mdiLightbulb, mdiPower, mdiRestore, mdiStop } from "../icons";
import {
  cardView,
  findTimelineEntity,
  percentAt,
  type CardConfig,
  type CardHass,
  type CardView,
  type EntityRegistryEntry,
  type StatusPart,
} from "./card-model";

const SLIDER_STEP = 5;
const SEND_DELAY_MS = 300;
/** Redraws the countdown of a running Scene Override. Home Assistant is not polled; this only re-reads the clock. */
const COUNTDOWN_MS = 1000;

/**
 * Lovelace card for one Light Group's Group Light, in the look of a Mushroom light card:
 * power, brightness, the Timeline running, and a Reset that hands the group back to the
 * Timeline (ends a Manual Hold and returns the Dimmer Level to neutral).
 */
export class KeyframeLightsCard extends LitElement {
  @property({ attribute: false }) hass?: CardHass;
  @state() private _config?: CardConfig;
  /** While dragging or typing on the slider: the value not yet confirmed by Home Assistant. */
  @state() private _pending: number | null = null;
  private _sendTimer?: number;
  private _countdown?: number;
  /** The last render showed a Scene Override, so the countdown has to keep redrawing it. */
  private _countingDown = false;
  private _dragging = false;

  static getConfigElement(): HTMLElement {
    return document.createElement("keyframe-lights-card-editor");
  }

  static getStubConfig(hass: CardHass): Partial<CardConfig> {
    const first = Object.values((hass.entities ?? {}) as Record<string, EntityRegistryEntry | undefined>).find(
      (e) => e?.platform === "keyframe_lights" && e.entity_id.startsWith("light."),
    );
    return { entity: first?.entity_id ?? "" };
  }

  setConfig(config: CardConfig): void {
    if (!config?.entity || !config.entity.startsWith("light.")) {
      throw new Error("Choose the Group Light (a light.* entity) of a Light Group.");
    }
    this._config = config;
  }

  getCardSize(): number {
    return 3;
  }

  getGridOptions() {
    return { columns: 6, rows: "auto", min_columns: 4 };
  }

  protected override shouldUpdate(changed: PropertyValues<this>): boolean {
    if (!this._config || !this.hass) return true;
    const old = changed.get("hass") as CardHass | undefined;
    if (changed.size !== 1 || !changed.has("hass") || !old) return true;
    const ids = [this._config.entity, this._config.timeline_entity ?? findTimelineEntity(this.hass, this._config)];
    return ids.some((id) => id && old.states[id] !== this.hass!.states[id]);
  }

  override connectedCallback() {
    super.connectedCallback();
    this._countdown = window.setInterval(() => {
      if (this._countingDown) this.requestUpdate();
    }, COUNTDOWN_MS);
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    window.clearInterval(this._countdown);
    this._countdown = undefined;
    window.clearTimeout(this._sendTimer);
    this._sendTimer = undefined;
  }

  // --- actions ---------------------------------------------------------------

  private _call(domain: string, service: string, data: Record<string, unknown>) {
    void this.hass?.callService(domain, service, data);
  }

  private _toggle = () => this._call("light", "toggle", { entity_id: this._config!.entity });

  /** Ends a Scene Override with restore, or does the usual Reset back to the Timeline. */
  private _reset = () => this._call("keyframe_lights", "reset", { entity_id: this._config!.entity });

  private _moreInfo = () =>
    this.dispatchEvent(
      new CustomEvent("hass-more-info", { detail: { entityId: this._config!.entity }, bubbles: true, composed: true }),
    );

  private _selectTimeline(view: CardView, ev: Event) {
    const option = (ev.target as HTMLSelectElement).value;
    if (view.timeline && option !== view.timeline.current) {
      this._call("select", "select_option", { entity_id: view.timeline.entityId, option });
    }
  }

  private _send(percent: number) {
    window.clearTimeout(this._sendTimer);
    this._sendTimer = window.setTimeout(() => {
      this._sendTimer = undefined;
      this._call("light", "turn_on", { entity_id: this._config!.entity, brightness_pct: percent });
    }, SEND_DELAY_MS);
  }

  private _drag(ev: PointerEvent, commit: boolean) {
    const track = ev.currentTarget as HTMLElement;
    const rect = track.getBoundingClientRect();
    this._pending = percentAt(ev.clientX, rect.left, rect.width);
    if (commit) {
      this._dragging = false;
      this._send(this._pending);
      track.releasePointerCapture?.(ev.pointerId);
    }
  }

  private _sliderDown(ev: PointerEvent) {
    (ev.currentTarget as HTMLElement).setPointerCapture?.(ev.pointerId);
    this._dragging = true;
    this._drag(ev, false);
  }

  private _sliderMove(ev: PointerEvent) {
    if (this._dragging) this._drag(ev, false);
  }

  private _sliderUp(ev: PointerEvent) {
    if (this._dragging) this._drag(ev, true);
  }

  private _sliderKey(ev: KeyboardEvent, shown: number) {
    const delta =
      ev.key === "ArrowRight" || ev.key === "ArrowUp" ? SLIDER_STEP : ev.key === "ArrowLeft" || ev.key === "ArrowDown" ? -SLIDER_STEP : 0;
    const target = ev.key === "Home" ? 1 : ev.key === "End" ? 100 : shown + delta;
    if (!delta && ev.key !== "Home" && ev.key !== "End") return;
    ev.preventDefault();
    this._pending = Math.max(1, Math.min(100, target));
    this._send(this._pending);
  }

  protected override willUpdate(changed: PropertyValues<this>) {
    // Home Assistant reported the light again: stop showing the local brightness.
    if (changed.has("hass") && this._pending !== null && !this._dragging && this._sendTimer === undefined) {
      this._pending = null;
    }
  }

  // --- render ------------------------------------------------------------------

  /**
   * The status parts joined with " · ". A Scene Override's Scene name is cut with an ellipsis and its
   * time left sits in the same run, so the time stays visible in the two-line clamp.
   */
  private _statusLine(view: CardView) {
    const parts = view.status;
    const at = parts.findIndex((part) => part.truncate);
    const plain = (list: StatusPart[]) =>
      list.map(
        (part, i) => html`${i ? " · " : nothing}<span class=${part.tone === "hold" ? "hold" : ""}>${part.text}</span>`,
      );
    if (at < 0) return plain(parts);
    // The Scene name and the time left after it are one template, so the markup stays balanced.
    const scene = parts[at];
    const time = parts[at + 1];
    return html`${plain(parts.slice(0, at))}${at ? " · " : nothing}<span class="run"
        ><span class="scene hold">${scene.text}</span
        ><span class="rest"> · <span class="hold">${time?.text ?? ""}</span></span></span>`;
  }

  protected override render() {
    if (!this._config || !this.hass) return nothing;
    const view = cardView(this.hass, this._config);
    if (!view) {
      return html`<ha-card><div class="missing">Entity not found: ${this._config.entity}</div></ha-card>`;
    }
    const shown = this._pending ?? view.percent;
    const showSlider = view.on;
    const disabled = !view.available;
    this._countingDown = view.override !== null;
    const endLabel = view.override ? "End" : "Reset";
    return html`<ha-card class=${view.on ? "on" : "off"}>
      <div class="row head">
        <button class="shape" ?disabled=${disabled} @click=${this._toggle} aria-label="Toggle ${view.name}">${icon(mdiLightbulb, 24)}</button>
        <button class="text" @click=${this._moreInfo} title=${view.override ? `Scene override: ${view.override.scene}` : (view.holdDetail ?? "")}>
          <span class="primary">${view.name}</span>
          <span class="secondary">${this._statusLine(view)}</span>
        </button>
        <button class="ctl power" ?disabled=${disabled} aria-pressed=${view.on} aria-label="Power ${view.name}" @click=${this._toggle}>
          ${icon(mdiPower, 24)}
        </button>
      </div>
      ${showSlider
        ? html`<div
            class="slider"
            role="slider"
            tabindex=${disabled ? -1 : 0}
            aria-label="Brightness ${view.name}"
            aria-valuemin="1"
            aria-valuemax="100"
            aria-valuenow=${shown}
            aria-valuetext="${shown}%"
            aria-disabled=${disabled}
            @pointerdown=${this._sliderDown}
            @pointermove=${this._sliderMove}
            @pointerup=${this._sliderUp}
            @keydown=${(ev: KeyboardEvent) => this._sliderKey(ev, shown)}
          >
            <div class="fill" style="width:${shown}%"></div>
            <div class="handle" style="left:${shown}%"></div>
          </div>`
        : nothing}
      ${view.timeline || view.away
        ? html`<div class="foot">
            ${view.timeline
              ? html`<div class="tl">
                  <span class="fbtn" aria-hidden="true">
                    ${icon(mdiClockOutline, 18)}<span class="t">${view.timeline.label}</span>${view.timeline.selected
                      ? html`<span class="pin" title="Selected"></span>`
                      : nothing}${icon(mdiChevronDown, 16)}
                  </span>
                  <select
                    aria-label="Timeline for ${view.name}"
                    @change=${(ev: Event) => this._selectTimeline(view, ev)}
                  >
                    ${view.timeline.options.map(
                      (option) => html`<option value=${option} ?selected=${option === view.timeline!.current}>${option}</option>`,
                    )}
                  </select>
                </div>`
              : html`<span></span>`}
            ${view.away
              ? view.override
                ? html`<button class="fbtn back" @click=${this._reset} title="End the Scene override: the group goes back to how it was" aria-label="End the Scene override on ${view.name}">
                    ${icon(mdiStop, 18)}${endLabel}
                  </button>`
                : html`<button class="fbtn back" @click=${this._reset} title="Back to the Timeline: ends the hold and resets the dimmer" aria-label="Reset ${view.name} to the Timeline">
                    ${icon(mdiRestore, 18)}${endLabel}
                  </button>`
              : nothing}
          </div>`
        : nothing}
    </ha-card>`;
  }

  static override styles = css`
    :host {
      /* A long Scene name must not widen a grid column: the card shrinks and the name is cut. */
      min-width: 0;
      --kl-accent: var(--state-light-active-color, #ffa528);
      --kl-hold: var(--warning-color, #ff9800);
      --kl-follow: var(--primary-color, #03a9f4);
      --kl-ctl-bg: color-mix(in srgb, var(--disabled-color, #bdbdbd) 20%, transparent);
      --kl-size: var(--mush-control-height, 42px);
      --kl-radius: var(--mush-control-border-radius, 12px);
      --kl-gap: 12px;
    }
    * {
      box-sizing: border-box;
    }
    ha-card {
      display: flex;
      flex-direction: column;
      gap: var(--kl-gap);
      padding: var(--kl-gap);
      height: 100%;
    }
    button {
      font: inherit;
      color: inherit;
      border: 0;
      background: none;
      padding: 0;
      margin: 0;
      cursor: pointer;
      -webkit-tap-highlight-color: transparent;
    }
    button:disabled {
      cursor: default;
    }
    button:focus-visible,
    .slider:focus-visible {
      outline: 2px solid var(--primary-color);
      outline-offset: 2px;
    }
    .missing {
      padding: 4px;
      color: var(--error-color, #db4437);
    }
    .row {
      display: flex;
      align-items: center;
      gap: var(--kl-gap);
      min-width: 0;
    }
    .shape {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      flex: none;
      display: grid;
      place-items: center;
      color: var(--secondary-text-color);
      background: color-mix(in srgb, var(--secondary-text-color) 20%, transparent);
    }
    .on .shape {
      color: var(--kl-accent);
      background: color-mix(in srgb, var(--kl-accent) 20%, transparent);
    }
    .text {
      flex: 1;
      min-width: 0;
      text-align: left;
      display: flex;
      flex-direction: column;
    }
    .primary {
      font-size: 14px;
      font-weight: 500;
      line-height: 20px;
      color: var(--primary-text-color);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    /* Two lines at most: "5% · Held by Dev · 22:50" does not fit in a narrow section. */
    .secondary {
      font-size: 12px;
      line-height: 16px;
      color: var(--secondary-text-color);
      overflow: hidden;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
    }
    .secondary .hold {
      color: var(--kl-hold);
      font-weight: 500;
    }
    /* A long Scene name is cut with an ellipsis; the time left after it never wraps away. */
    .secondary .run {
      display: inline-flex;
      align-items: baseline;
      max-width: 100%;
      min-width: 0;
      vertical-align: bottom;
    }
    .secondary .scene {
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    /* pre keeps the space before the dot: a flex item would otherwise lose its leading space. */
    .secondary .rest {
      flex: none;
      white-space: pre;
    }
    .ctl {
      width: var(--kl-size);
      height: var(--kl-size);
      border-radius: var(--kl-radius);
      flex: none;
      display: grid;
      place-items: center;
      background: var(--kl-ctl-bg);
      color: var(--secondary-text-color);
    }
    .on .ctl.power {
      background: color-mix(in srgb, var(--kl-accent) 20%, transparent);
      color: var(--kl-accent);
    }
    .ctl:disabled {
      opacity: 0.4;
    }
    .slider {
      position: relative;
      height: var(--kl-size);
      border-radius: var(--kl-radius);
      background: var(--kl-ctl-bg);
      overflow: hidden;
      cursor: pointer;
      touch-action: pan-y;
      user-select: none;
    }
    .slider[aria-disabled="true"] {
      opacity: 0.5;
      pointer-events: none;
    }
    .fill {
      position: absolute;
      inset: 0 auto 0 0;
      background: var(--kl-accent);
    }
    .handle {
      position: absolute;
      top: 0;
      bottom: 0;
      width: 4px;
      margin-left: -10px;
      border-radius: 2px;
      background: #fff;
      transform: scaleY(0.4);
      box-shadow: 0 0 2px rgba(0, 0, 0, 0.4);
    }
    .foot {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      min-height: 36px;
    }
    .fbtn {
      height: 36px;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 13px;
      font-weight: 500;
      color: var(--secondary-text-color);
      min-width: 0;
      border-radius: 8px;
    }
    .fbtn svg {
      flex: none;
    }
    .fbtn .t {
      color: var(--primary-text-color);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .fbtn .pin {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: var(--kl-follow);
      flex: none;
    }
    .fbtn.back {
      padding: 0 12px 0 10px;
      border-radius: 10px;
      color: var(--kl-hold);
      background: color-mix(in srgb, var(--kl-hold) 14%, transparent);
    }
    .fbtn.back:hover {
      background: color-mix(in srgb, var(--kl-hold) 24%, transparent);
    }
    /* The picker is the browser's own select laid invisibly over the label: native menu, keyboard and mobile sheet. */
    .tl {
      position: relative;
      min-width: 0;
      padding-right: 4px;
    }
    .tl:hover .t {
      text-decoration: underline;
      text-underline-offset: 3px;
    }
    .tl:focus-within {
      outline: 2px solid var(--primary-color);
      outline-offset: 4px;
      border-radius: 8px;
    }
    .tl select {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      opacity: 0;
      cursor: pointer;
      font: inherit;
    }
  `;
}
