import { LitElement, css, html, nothing } from "lit";
import { property } from "lit/decorators.js";

import { sharedStyles } from "../styles";
import type { Capabilities, LightSetting } from "../types";
import {
  DEFAULT_MAX_KELVIN,
  DEFAULT_MIN_KELVIN,
  cssRgb,
  define,
  emptySetting,
  hexToRgb,
  kelvinToRgb,
  rgbToHex,
} from "../util";

type ColorMode = "inherit" | "none" | "temp" | "color";

let uid = 0;

/**
 * Edits one Light Setting, offering only what `capabilities` supports.
 * mode "default": the Scene Default. mode "override": a per-light Light Setting
 * where each part can be left to the Scene Default (null).
 * Fires `value-changed` with the new LightSetting.
 */
export class KlLightSettingEditor extends LitElement {
  @property({ attribute: false }) value: LightSetting = emptySetting();
  @property({ attribute: false }) capabilities!: Capabilities;
  /** The Scene Default, shown for inherited values in override mode. */
  @property({ attribute: false }) base: LightSetting | null = null;
  @property() mode: "default" | "override" = "default";

  private _id = `lse${++uid}`;

  private _emit(patch: Partial<LightSetting>) {
    const value = { ...this.value, ...patch };
    this.dispatchEvent(new CustomEvent("value-changed", { detail: value, bubbles: false, composed: false }));
  }

  private get _kelvinRange(): [number, number] {
    const c = this.capabilities;
    return [c.min_kelvin ?? DEFAULT_MIN_KELVIN, c.max_kelvin ?? DEFAULT_MAX_KELVIN];
  }

  private _colorMode(): ColorMode {
    if (this.value.rgb_color) return "color";
    if (this.value.color_temp_kelvin !== null) return "temp";
    return this.mode === "override" ? "inherit" : "none";
  }

  private _setColorMode(mode: ColorMode) {
    const [lo, hi] = this._kelvinRange;
    const baseK = this.base?.color_temp_kelvin;
    if (mode === "inherit" || mode === "none") this._emit({ color_temp_kelvin: null, rgb_color: null });
    else if (mode === "temp")
      this._emit({
        rgb_color: null,
        color_temp_kelvin: Math.min(hi, Math.max(lo, this.value.color_temp_kelvin ?? baseK ?? 2700)),
      });
    else this._emit({ color_temp_kelvin: null, rgb_color: this.value.rgb_color ?? this.base?.rgb_color ?? [255, 160, 60] });
  }

  protected override render() {
    const v = this.value;
    const caps = this.capabilities;
    const override = this.mode === "override";
    const effectiveOn = v.on ?? (override ? this.base?.on ?? true : true);
    const colorMode = this._colorMode();
    const [lo, hi] = this._kelvinRange;
    const unsupportedTemp = v.color_temp_kelvin !== null && !caps.color_temp;
    const unsupportedColor = v.rgb_color !== null && !caps.color;
    const kelvin = v.color_temp_kelvin ?? this.base?.color_temp_kelvin ?? Math.round((lo + hi) / 2);
    const gradient = [0, 0.25, 0.5, 0.75, 1].map((f) => cssRgb(kelvinToRgb(lo + (hi - lo) * f))).join(", ");
    const inheritedBrightness = this.base?.brightness ?? 100;

    return html`
      <div class="grid">
        <div class="field">
          <span class="label" id="${this._id}-p">Power</span>
          <div class="segmented" role="group" aria-labelledby="${this._id}-p">
            ${override
              ? html`<button aria-pressed=${v.on === null} @click=${() => this._emit({ on: null })}>Scene Default</button>`
              : nothing}
            <button aria-pressed=${override ? v.on === true : v.on !== false} @click=${() => this._emit({ on: true })}>On</button>
            <button aria-pressed=${v.on === false} @click=${() => this._emit({ on: false })}>Off</button>
          </div>
        </div>

        ${!effectiveOn
          ? html`<p class="muted small">Off in this Scene — a Transition into it dims this light all the way to off.</p>`
          : html`
              ${caps.brightness
                ? html`<div class="field">
                    <span class="label" id="${this._id}-b">Brightness</span>
                    ${override
                      ? html`<div class="segmented" role="group" aria-labelledby="${this._id}-b">
                          <button aria-pressed=${v.brightness === null} @click=${() => this._emit({ brightness: null })}>
                            Scene Default (${Math.round(inheritedBrightness)}%)
                          </button>
                          <button
                            aria-pressed=${v.brightness !== null}
                            @click=${() => v.brightness === null && this._emit({ brightness: inheritedBrightness })}
                          >
                            Custom
                          </button>
                        </div>`
                      : nothing}
                    ${!override || v.brightness !== null
                      ? html`<div class="row slider-row">
                          <input
                            type="range"
                            min="1"
                            max="100"
                            step="1"
                            aria-labelledby="${this._id}-b"
                            .value=${String(v.brightness ?? 100)}
                            @input=${(e: Event) => this._emit({ brightness: Number((e.target as HTMLInputElement).value) })}
                          />
                          <output>${Math.round(v.brightness ?? 100)}%</output>
                        </div>`
                      : nothing}
                  </div>`
                : nothing}

              ${caps.color_temp || caps.color || unsupportedColor || unsupportedTemp
                ? html`<div class="field">
                    <span class="label" id="${this._id}-c">Colour</span>
                    <div class="segmented" role="group" aria-labelledby="${this._id}-c">
                      ${override
                        ? html`<button aria-pressed=${colorMode === "inherit"} @click=${() => this._setColorMode("inherit")}>
                            Scene Default
                          </button>`
                        : html`<button aria-pressed=${colorMode === "none"} @click=${() => this._setColorMode("none")}>Not set</button>`}
                      ${caps.color_temp
                        ? html`<button aria-pressed=${colorMode === "temp"} @click=${() => this._setColorMode("temp")}>White</button>`
                        : nothing}
                      ${caps.color
                        ? html`<button aria-pressed=${colorMode === "color"} @click=${() => this._setColorMode("color")}>Colour</button>`
                        : nothing}
                    </div>
                    ${colorMode === "temp" && caps.color_temp
                      ? html`<div class="row slider-row">
                          <input
                            class="kelvin"
                            type="range"
                            min=${lo}
                            max=${hi}
                            step="50"
                            aria-label="Colour temperature in kelvin"
                            style="--track: linear-gradient(90deg, ${gradient})"
                            .value=${String(kelvin)}
                            @input=${(e: Event) => this._emit({ color_temp_kelvin: Number((e.target as HTMLInputElement).value) })}
                          />
                          <output>${kelvin} K</output>
                        </div>
                        <span class="small muted">${lo}–${hi} K</span>`
                      : nothing}
                    ${colorMode === "color" && caps.color
                      ? html`<div class="row">
                          <input
                            type="color"
                            aria-label="Colour"
                            .value=${rgbToHex(v.rgb_color ?? [255, 255, 255])}
                            @input=${(e: Event) => this._emit({ rgb_color: hexToRgb((e.target as HTMLInputElement).value) })}
                          />
                          <code>${rgbToHex(v.rgb_color ?? [255, 255, 255])}</code>
                        </div>`
                      : nothing}
                    ${unsupportedTemp || unsupportedColor
                      ? html`<div class="issue warning">
                          <span>
                            ${unsupportedColor ? "A colour" : "A colour temperature"} is set but not supported by
                            ${override ? "this light" : "any light in the group"}.
                          </span>
                          <button class="btn" @click=${() => this._emit({ color_temp_kelvin: null, rgb_color: null })}>Clear</button>
                        </div>`
                      : nothing}
                  </div>`
                : nothing}
            `}
      </div>
    `;
  }

  static override styles = [
    sharedStyles,
    css`
      :host {
        display: block;
      }
      .grid {
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      p {
        margin: 0;
      }
      .slider-row {
        flex-wrap: nowrap;
      }
      .slider-row input {
        flex: 1;
      }
      output {
        min-width: 56px;
        text-align: right;
        font-variant-numeric: tabular-nums;
      }
      input.kelvin {
        appearance: none;
        -webkit-appearance: none;
        height: 10px;
        border-radius: 5px;
        background: var(--track);
        margin: 12px 0;
      }
      input.kelvin::-webkit-slider-thumb {
        -webkit-appearance: none;
        width: 20px;
        height: 20px;
        border-radius: 50%;
        background: var(--kl-card);
        border: 2px solid var(--kl-text);
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.4);
      }
      input.kelvin::-moz-range-thumb {
        width: 18px;
        height: 18px;
        border-radius: 50%;
        background: var(--kl-card);
        border: 2px solid var(--kl-text);
      }
      code {
        font-size: 12px;
        color: var(--kl-text-2);
      }
      .issue {
        align-items: center;
      }
    `,
  ];
}

define("kl-light-setting-editor", KlLightSettingEditor);
