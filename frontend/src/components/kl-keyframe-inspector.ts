import { LitElement, css, html, nothing } from "lit";
import { property } from "lit/decorators.js";

import { newSunSpec } from "../defaults";
import { icon, mdiAlert, mdiAlertCircle, mdiDelete, mdiPencil } from "../icons";
import { sharedStyles } from "../styles";
import type {
  Direction,
  EasingPreset,
  Keyframe,
  KeyframeKind,
  LightGroup,
  ResolvedKeyframeInfo,
  SunEventKind,
  SunSpec,
  TransitionKind,
  ValidationIssue,
} from "../types";
import { EASING_LABELS, SUN_EVENT_LABELS, define, fire, isError, produce } from "../util";

export interface KeyframeChange {
  keyframe: Keyframe;
  /** Re-sort the Timeline by time after this change. */
  reorder: boolean;
}

/** Every field of one keyframe. Fires `keyframe-changed`, `delete-keyframe`, `edit-scene`. */
export class KlKeyframeInspector extends LitElement {
  @property({ attribute: false }) keyframe!: Keyframe;
  @property({ attribute: false }) group!: LightGroup;
  @property({ attribute: false }) resolved: ResolvedKeyframeInfo | null = null;
  @property({ attribute: false }) issues: ValidationIssue[] = [];
  @property() dateLabel = "";
  @property({ type: Number }) index = 0;

  private _change(fn: (k: Keyframe) => void, reorder = false) {
    fire<KeyframeChange>(this, "keyframe-changed", { keyframe: produce(this.keyframe, fn), reorder });
  }

  private _changeSun(fn: (s: SunSpec) => void, reorder = true) {
    this._change((k) => {
      k.sun = k.sun ?? newSunSpec();
      fn(k.sun);
    }, reorder);
  }

  private _setKind(kind: KeyframeKind) {
    if (kind === this.keyframe.kind) return;
    this._change((k) => {
      k.kind = kind;
      if (kind === "clock") {
        k.clock_time = this.resolved?.at ?? "12:00";
        k.sun = null;
      } else {
        k.clock_time = null;
        k.sun = newSunSpec();
      }
    }, true);
  }

  private _num(e: Event, fallback: number): number {
    const v = Number((e.target as HTMLInputElement).value);
    return Number.isFinite(v) ? v : fallback;
  }

  protected override render() {
    const kf = this.keyframe;
    const sun = kf.sun;
    const scenes = Object.values(this.group.scenes);
    const sceneKnown = !!this.group.scenes[kf.scene_id];
    const r = this.resolved;
    return html`
      <div class="head row">
        <div class="title">
          <h3>${kf.kind === "clock" ? "Clock Keyframe" : "Solar Keyframe"} ${this.index + 1}</h3>
          <span class="muted small">
            ${r ? html`At <strong>${r.at}</strong>${this.dateLabel ? ` on ${this.dateLabel}` : ""}` : "Not placed yet"}
            ${r && r.span.earliest !== r.span.latest ? html` · Yearly Span ${r.span.earliest}–${r.span.latest}` : nothing}
            ${r?.pinned ? html` · <span class="pinned">Pinned</span>` : nothing}
          </span>
        </div>
        <span class="spacer"></span>
        <button class="btn danger" @click=${() => fire(this, "delete-keyframe", kf.id)}>${icon(mdiDelete, 18)} Delete</button>
      </div>

      ${this.issues.length
        ? html`<div class="issues">
            ${this.issues.map(
              (i) => html`<div class="issue ${isError(i) ? "error" : "warning"}">
                ${icon(isError(i) ? mdiAlertCircle : mdiAlert, 18)}<span>${i.message}</span>
              </div>`,
            )}
          </div>`
        : nothing}
      ${r?.pinned
        ? html`<div class="issue warning">
            ${icon(mdiAlert, 18)}
            <span>Pinning is holding this keyframe next to its neighbour because their Yearly Spans overlap. Adjust Compression or the Clamp Window to fix the Timeline.</span>
          </div>`
        : nothing}

      <div class="grid">
        <fieldset class="stack">
          <legend>Anchor</legend>
          <div class="segmented" role="group" aria-label="Keyframe kind">
            <button aria-pressed=${kf.kind === "clock"} @click=${() => this._setKind("clock")}>Clock</button>
            <button aria-pressed=${kf.kind === "solar"} @click=${() => this._setKind("solar")}>Solar</button>
          </div>

          ${kf.kind === "clock"
            ? html`<label class="field">
                <span class="label">Time</span>
                <input
                  type="time"
                  step="60"
                  required
                  .value=${kf.clock_time ?? ""}
                  aria-invalid=${!kf.clock_time}
                  @change=${(e: Event) => {
                    const v = (e.target as HTMLInputElement).value;
                    if (v) this._change((k) => (k.clock_time = v.slice(0, 5)), true);
                  }}
                />
              </label>`
            : sun
              ? this._renderSun(sun)
              : nothing}
        </fieldset>

        <fieldset class="stack">
          <legend>Scene</legend>
          <div class="row nowrap">
            <select
              aria-label="Scene"
              aria-invalid=${!sceneKnown}
              @change=${(e: Event) => this._change((k) => (k.scene_id = (e.target as HTMLSelectElement).value))}
            >
              ${sceneKnown ? nothing : html`<option value="" selected disabled>Unknown Scene</option>`}
              ${scenes.map((s) => html`<option value=${s.id} ?selected=${s.id === kf.scene_id}>${s.name}</option>`)}
            </select>
            <button
              class="icon-btn"
              title="Edit Scene"
              aria-label="Edit Scene"
              ?disabled=${!sceneKnown}
              @click=${() => fire(this, "edit-scene", kf.scene_id)}
            >
              ${icon(mdiPencil, 20)}
            </button>
          </div>

          <span class="label" id="tr-l">Transition</span>
          <div class="segmented" role="group" aria-labelledby="tr-l">
            ${(["blend", "fade"] as TransitionKind[]).map(
              (t) => html`<button
                aria-pressed=${kf.transition.kind === t}
                @click=${() => this._change((k) => (k.transition.kind = t))}
              >
                ${t === "blend" ? "Blend" : "Fade"}
              </button>`,
            )}
          </div>
          <span class="small muted">
            ${kf.transition.kind === "blend"
              ? "Moves continuously from the previous keyframe’s Scene across the whole gap."
              : "Holds the previous Scene, then changes over a short time ending at this keyframe."}
          </span>
          ${kf.transition.kind === "fade"
            ? html`<label class="field">
                <span class="label">Fade (minutes)</span>
                <input
                  type="number"
                  min="0.5"
                  max="720"
                  step="0.5"
                  .value=${String(kf.transition.fade_minutes)}
                  @change=${(e: Event) =>
                    this._change((k) => (k.transition.fade_minutes = Math.max(0.5, this._num(e, k.transition.fade_minutes))))}
                />
              </label>`
            : nothing}
          <label class="field">
            <span class="label">Easing Curve</span>
            <select
              @change=${(e: Event) =>
                this._change((k) => {
                  k.transition.easing = { preset: (e.target as HTMLSelectElement).value as EasingPreset, bezier: null };
                })}
            >
              ${kf.transition.easing.bezier
                ? html`<option selected disabled>Custom (${kf.transition.easing.bezier.join(", ")})</option>`
                : nothing}
              ${(Object.keys(EASING_LABELS) as EasingPreset[]).map(
                (p) => html`<option value=${p} ?selected=${!kf.transition.easing.bezier && kf.transition.easing.preset === p}>
                  ${EASING_LABELS[p]}
                </option>`,
              )}
            </select>
          </label>
        </fieldset>

        <fieldset class="stack">
          <legend>Power</legend>
          <label class="check">
            <input type="checkbox" .checked=${kf.auto_on} @change=${(e: Event) => this._change((k) => (k.auto_on = (e.target as HTMLInputElement).checked))} />
            <span class="text">
              <span>Auto On</span>
              <span class="small muted">Switch the Light Group on when this keyframe (or its Transition) is reached, even if it was off.</span>
            </span>
          </label>
          <label class="check">
            <input
              type="checkbox"
              .checked=${kf.reset_dimmer}
              @change=${(e: Event) => this._change((k) => (k.reset_dimmer = (e.target as HTMLInputElement).checked))}
            />
            <span class="text">
              <span>Reset Dimmer</span>
              <span class="small muted">At this keyframe, return the Dimmer Level to neutral and end any Manual Hold.</span>
            </span>
          </label>
        </fieldset>
      </div>
    `;
  }

  private _renderSun(sun: SunSpec) {
    const clampOn = !!sun.clamp;
    return html`
      <label class="field">
        <span class="label">Sun Event</span>
        <select
          @change=${(e: Event) =>
            this._changeSun((s) => {
              s.event = (e.target as HTMLSelectElement).value as SunEventKind;
              if (s.event === "elevation") {
                s.elevation = s.elevation ?? 0;
                s.direction = s.direction ?? "setting";
              } else {
                s.elevation = null;
                s.direction = null;
              }
            })}
        >
          ${(Object.keys(SUN_EVENT_LABELS) as SunEventKind[]).map(
            (ev) => html`<option value=${ev} ?selected=${sun.event === ev}>${SUN_EVENT_LABELS[ev]}</option>`,
          )}
        </select>
      </label>
      ${sun.event === "elevation"
        ? html`<div class="row nowrap">
            <label class="field grow">
              <span class="label">Elevation (°)</span>
              <input
                type="number"
                min="-18"
                max="90"
                step="0.5"
                .value=${String(sun.elevation ?? 0)}
                @change=${(e: Event) => this._changeSun((s) => (s.elevation = Math.max(-18, Math.min(90, this._num(e, 0)))))}
              />
            </label>
            <div class="field">
              <span class="label" id="dir-l">Direction</span>
              <div class="segmented" role="group" aria-labelledby="dir-l">
                ${(["rising", "setting"] as Direction[]).map(
                  (d) => html`<button aria-pressed=${sun.direction === d} @click=${() => this._changeSun((s) => (s.direction = d))}>
                    ${d === "rising" ? "Rising" : "Setting"}
                  </button>`,
                )}
              </div>
            </div>
          </div>`
        : nothing}
      <label class="field">
        <span class="label">Offset (minutes, negative = before)</span>
        <input
          type="number"
          min="-720"
          max="720"
          step="5"
          .value=${String(sun.offset_minutes)}
          @change=${(e: Event) => this._changeSun((s) => (s.offset_minutes = Math.max(-720, Math.min(720, this._num(e, 0)))))}
        />
      </label>
      <div class="field">
        <span class="label" id="cmp-l">Compression</span>
        <div class="row nowrap">
          <input
            type="range"
            min="0"
            max="100"
            step="1"
            aria-labelledby="cmp-l"
            .value=${String(sun.compression)}
            @input=${(e: Event) => this._changeSun((s) => (s.compression = this._num(e, 100)))}
          />
          <output>${Math.round(sun.compression)}%</output>
        </div>
        <span class="small muted">100% follows the sun exactly; 0% is a fixed clock time all year.</span>
      </div>
      <label class="check">
        <input
          type="checkbox"
          .checked=${clampOn}
          @change=${(e: Event) =>
            this._changeSun((s) => {
              s.clamp = (e.target as HTMLInputElement).checked
                ? { earliest: this.resolved?.span.earliest ?? null, latest: this.resolved?.span.latest ?? null }
                : null;
            })}
        />
        <span class="text">
          <span>Clamp Window</span>
          <span class="small muted">Never earlier or later than these times (applied after Compression).</span>
        </span>
      </label>
      ${clampOn
        ? html`<div class="row nowrap">
            <label class="field grow">
              <span class="label">Earliest</span>
              <input
                type="time"
                step="60"
                .value=${sun.clamp?.earliest ?? ""}
                @change=${(e: Event) =>
                  this._changeSun((s) => {
                    s.clamp = { earliest: (e.target as HTMLInputElement).value.slice(0, 5) || null, latest: s.clamp?.latest ?? null };
                  })}
              />
            </label>
            <label class="field grow">
              <span class="label">Latest</span>
              <input
                type="time"
                step="60"
                .value=${sun.clamp?.latest ?? ""}
                @change=${(e: Event) =>
                  this._changeSun((s) => {
                    s.clamp = { earliest: s.clamp?.earliest ?? null, latest: (e.target as HTMLInputElement).value.slice(0, 5) || null };
                  })}
              />
            </label>
          </div>`
        : nothing}
    `;
  }

  static override styles = [
    sharedStyles,
    css`
      :host {
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      .head {
        flex-wrap: nowrap;
        align-items: flex-start;
      }
      .title {
        display: flex;
        flex-direction: column;
        min-width: 0;
      }
      .pinned {
        color: var(--kl-warning);
        font-weight: 500;
      }
      .issues {
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(min(100%, 240px), 1fr));
        gap: 16px;
        align-items: start;
      }
      fieldset {
        border: 1px solid var(--kl-divider);
        border-radius: 8px;
        padding: 12px;
        margin: 0;
        min-width: 0;
      }
      legend {
        padding: 0 6px;
        font-weight: 500;
        color: var(--kl-text-2);
        font-size: 12px;
        text-transform: uppercase;
        letter-spacing: 0.04em;
      }
      .nowrap {
        flex-wrap: nowrap;
        align-items: flex-end;
      }
      .grow {
        flex: 1;
      }
      output {
        min-width: 44px;
        text-align: right;
        font-variant-numeric: tabular-nums;
      }
    `,
  ];
}

define("kl-keyframe-inspector", KlKeyframeInspector);
