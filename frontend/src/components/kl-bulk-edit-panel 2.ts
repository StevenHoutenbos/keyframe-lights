import { LitElement, css, html, nothing, type TemplateResult } from "lit";
import { property, state } from "lit/decorators.js";

import {
  LIGHT_PROPERTY_LABELS,
  applyBulk,
  copyName,
  diffSelection,
  getKeyframe,
  hasKeyframePatch,
  hasLightChange,
  keyframeTimeLabel,
  refKey,
  sceneKey,
  sharedScenes,
  summarize,
  type BulkEdit,
  type BulkResult,
  type ChangeRow,
  type Groups,
  type KeyframePatch,
  type KeyframeRef,
  type LightChange,
  type LightNote,
  type SceneChoice,
  type Shared,
} from "../bulk-edit";
import { icon, mdiClose, mdiLightbulb, mdiStop } from "../icons";
import { MultiScenePreviewController, type ScenePreviewEntry } from "../preview";
import { sharedStyles } from "../styles";
import type { Direction, EasingPreset, HomeAssistant, Keyframe, LightInfo, SunEventKind, TransitionKind } from "../types";
import { EASING_LABELS, NO_CAPABILITIES, SUN_EVENT_LABELS, define, fire, formatClock, newId, sceneName } from "../util";

type Mode = "absolute" | "relative";

/** Detail of `bulk-apply`: the changed Light Groups and the before → after rows. */
export interface BulkApplyDetail {
  result: BulkResult;
  rows: ChangeRow[];
}

const num = (e: Event): number | undefined => {
  const raw = (e.target as HTMLInputElement).value;
  if (raw.trim() === "") return undefined;
  const v = Number(raw);
  return Number.isFinite(v) ? v : undefined;
};

const sharedText = <T,>(s: Shared<T>, fmt: (v: T) => string): string => (s.mixed ? "Mixed" : s.value === undefined ? "" : fmt(s.value));

/**
 * Bulk edit of a multi-selection of keyframes across Light Groups. Fields show
 * the shared value or Mixed; only touched fields are written, on Apply.
 * Fires `bulk-apply` (BulkApplyDetail), `bulk-undo`, `select-matching`,
 * `clear-selection` and `toggle-keyframe` (KeyframeRef).
 */
export class KlBulkEditPanel extends LitElement {
  @property({ attribute: false }) hass?: HomeAssistant;
  /** Every Light Group as currently edited (drafts over what is stored). */
  @property({ attribute: false }) groups: Groups = {};
  @property({ attribute: false }) selection: KeyframeRef[] = [];
  @property({ attribute: false }) lights: LightInfo[] = [];
  @property({ attribute: false }) minuteOf?: (groupId: string, kf: Keyframe) => number | null;
  /** Before → after of the last Apply, while it can be undone. */
  @property({ attribute: false }) report: ChangeRow[] | null = null;

  @state() private _kf: KeyframePatch = {};
  @state() private _on?: boolean;
  @state() private _onReplace = false;
  @state() private _bMode: Mode = "absolute";
  @state() private _b?: number;
  @state() private _bReplace = false;
  @state() private _kMode: Mode = "absolute";
  @state() private _k?: number;
  @state() private _kReplace = false;
  @state() private _choices: Record<string, SceneChoice> = {};

  private _preview = new MultiScenePreviewController(this);

  private _lightName = (id: string) => this.lights.find((l) => l.entity_id === id)?.name ?? id;
  private _caps = (id: string) => this.lights.find((l) => l.entity_id === id)?.capabilities ?? NO_CAPABILITIES;

  private get _lightChange(): LightChange {
    const c: LightChange = {};
    if (this._on !== undefined) c.on = { value: this._on, replaceOverrides: this._onReplace };
    if (this._b !== undefined) {
      c.brightness =
        this._bMode === "absolute" ? { mode: "absolute", value: this._b, replaceOverrides: this._bReplace } : { mode: "relative", percent: this._b };
    }
    if (this._k !== undefined) {
      c.kelvin = this._kMode === "absolute" ? { mode: "absolute", value: this._k, replaceOverrides: this._kReplace } : { mode: "relative", delta: this._k };
    }
    return c;
  }

  private get _edit(): BulkEdit {
    return { keyframe: this._kf, light: this._lightChange, sceneChoices: this._choices };
  }

  /** Ids for Scene copies, kept until Apply so every dry run (and the Preview) uses the same ones. */
  private _copyIds = new Map<string, string>();
  private _copyId = (key: string) => {
    if (!this._copyIds.has(key)) this._copyIds.set(key, newId());
    return this._copyIds.get(key)!;
  };

  private _dryRun(): BulkResult {
    return applyBulk(
      {
        groups: this.groups,
        selection: this.selection,
        capabilities: this._caps,
        lightName: this._lightName,
        minuteOf: this.minuteOf,
        copyId: this._copyId,
      },
      this._edit,
    );
  }

  private _patch(p: Partial<KeyframePatch>) {
    this._kf = { ...this._kf, ...p };
  }

  private _reset() {
    this._kf = {};
    this._on = undefined;
    this._b = undefined;
    this._k = undefined;
    this._onReplace = this._bReplace = this._kReplace = false;
  }

  private _apply() {
    const result = this._dryRun();
    if (!Object.keys(result.groups).length) return;
    const rows = diffSelection(this.groups, { ...this.groups, ...result.groups }, this.selection, this._lightName);
    fire<BulkApplyDetail>(this, "bulk-apply", { result, rows });
    this._copyIds.clear();
    this._reset();
  }

  // --- Preview on lights -------------------------------------------------------------

  /** Per affected Light Group: its first selected keyframe's Scene, as it would be after Apply. */
  private _previewEntries(result: BulkResult): ScenePreviewEntry[] {
    const out: ScenePreviewEntry[] = [];
    const seen = new Set<string>();
    for (const ref of this.selection) {
      if (seen.has(ref.groupId)) continue;
      const group = result.groups[ref.groupId] ?? this.groups[ref.groupId];
      const timeline = group?.timelines[ref.timelineId];
      const selected = new Set(this.selection.filter((r) => r.groupId === ref.groupId).map((r) => r.keyframeId));
      const kf = timeline?.keyframes.find((k) => selected.has(k.id));
      const scene = kf ? group.scenes[kf.scene_id] : undefined;
      if (!group || !scene) continue;
      seen.add(ref.groupId);
      out.push({ group, scene });
    }
    return out;
  }

  private _togglePreview() {
    if (this._preview.active) this._preview.stop();
    else if (this.hass) this._preview.start(this.hass, this._previewEntries(this._dryRun()));
  }

  protected override updated() {
    if (this._preview.active) this._preview.sync(this.hass, this._previewEntries(this._dryRun()));
  }

  // --- render ------------------------------------------------------------------------

  protected override render() {
    const sum = summarize(this.groups, this.selection);
    const result = this._dryRun();
    const lightTouched = hasLightChange(this._lightChange);
    const touched = hasKeyframePatch(this._kf) || lightTouched;
    const changes = Object.keys(result.groups).length;
    const shared = sharedScenes(this.groups, this.selection);

    return html`
      <div class="card stack">
        <div class="row head">
          <h3>${sum.count} keyframes selected</h3>
          <span class="muted">in ${sum.groupCount} Light Group${sum.groupCount === 1 ? "" : "s"}</span>
          <span class="spacer"></span>
          <button class="btn" @click=${() => fire(this, "select-matching")} title="Add keyframes in other Light Groups with the same Anchor">
            Select matching
          </button>
          <button class="btn" @click=${() => fire(this, "clear-selection")}>Clear selection</button>
        </div>
        <div class="chips">
          ${this.selection.map((ref) => this._renderChip(ref))}
        </div>

        <div class="grid">
          ${this._renderTime(sum)} ${this._renderTransition(sum)} ${this._renderLights(sum)}
        </div>

        ${shared.length ? this._renderShared(shared) : nothing}
        ${lightTouched ? this._renderNotes(result) : nothing}

        <div class="row actions">
          ${touched && !changes ? html`<span class="muted small">Nothing to change with these values.</span>` : nothing}
          <span class="spacer"></span>
          <button class="btn" ?disabled=${!this.hass} @click=${this._togglePreview} aria-pressed=${this._preview.active}>
            ${this._preview.active ? html`${icon(mdiStop, 18)} Stop preview` : html`${icon(mdiLightbulb, 18)} Preview on lights`}
          </button>
          <button class="btn" ?disabled=${!touched} @click=${this._reset}>Reset</button>
          <button class="btn primary" ?disabled=${!changes} @click=${this._apply}>Apply</button>
        </div>
        ${this._preview.active
          ? html`<div class="muted small">
              Showing on the lights of ${this._preview.groupIds.map((id) => this.groups[id]?.name ?? id).join(", ")}: the Scene of the
              first selected keyframe in each Light Group, with the values above applied.
            </div>`
          : nothing}
        ${this.report ? this._renderReport(this.report) : nothing}
      </div>
    `;
  }

  private _renderChip(ref: KeyframeRef) {
    const group = this.groups[ref.groupId];
    const kf = getKeyframe(this.groups, ref);
    if (!group || !kf) return nothing;
    const minute = this.minuteOf?.(ref.groupId, kf);
    const label = keyframeTimeLabel(kf);
    return html`<span class="chip ${kf.kind}">
      <span>${group.name} · ${label}${kf.kind === "solar" && minute != null ? ` (${formatClock(minute)})` : ""} · ${sceneName(group, kf.scene_id)}</span>
      <button class="chip-x" aria-label="Remove ${group.name} ${label} from the selection" @click=${() => fire(this, "toggle-keyframe", ref)}>
        ${icon(mdiClose, 14)}
      </button>
    </span>`;
  }

  private _label(text: string, isTouched: boolean, current: string, id?: string): TemplateResult {
    return html`<span class="label ${isTouched ? "touched" : ""}" id=${id ?? nothing}>
      ${text}${!isTouched && current ? html` <span class="current">· ${current}</span>` : nothing}
    </span>`;
  }

  private _renderTime(sum: ReturnType<typeof summarize>) {
    const p = this._kf;
    const sunEvent = p.sunEvent ?? (sum.sunEvent.mixed ? undefined : sum.sunEvent.value);
    const clamp = p.clamp !== undefined ? p.clamp : sum.clamp.mixed ? undefined : sum.clamp.value;
    const clampTouched = p.clamp !== undefined;
    const solarOff = !sum.allSolar;
    return html`<fieldset class="stack">
      <legend>Time</legend>
      <label class="field">
        ${this._label("Shift time (minutes, negative = earlier)", !!p.shiftMinutes, "")}
        <input
          type="number"
          step="5"
          min="-720"
          max="720"
          placeholder="e.g. −30"
          .value=${p.shiftMinutes ? String(p.shiftMinutes) : ""}
          @input=${(e: Event) => this._patch({ shiftMinutes: num(e) })}
        />
        <span class="small muted">Clock Keyframes change their time, Solar Keyframes their offset. Dragging the selection does the same.</span>
      </label>
      <label class="field">
        ${this._label("Clock time", p.clockTime !== undefined, sum.allClock ? sharedText(sum.clockTime, (v) => v ?? "--:--") : "")}
        <input
          type="time"
          step="60"
          ?disabled=${!sum.allClock}
          .value=${p.clockTime ?? (sum.allClock && !sum.clockTime.mixed ? (sum.clockTime.value ?? "") : "")}
          @change=${(e: Event) => {
            const v = (e.target as HTMLInputElement).value;
            this._patch({ clockTime: v ? v.slice(0, 5) : undefined });
          }}
        />
        ${!sum.allClock ? html`<span class="small muted">Only when every selected keyframe is a Clock Keyframe.</span>` : nothing}
      </label>

      <div class="solar stack ${solarOff ? "off" : ""}">
        ${solarOff
          ? html`<span class="small muted">Sun Event, offset, Compression and Clamp Window: only when every selected keyframe is a Solar Keyframe.</span>`
          : nothing}
        <label class="field">
          ${this._label("Sun Event", !!p.sunEvent, solarOff ? "" : sharedText(sum.sunEvent, (v) => SUN_EVENT_LABELS[v.event]))}
          <select
            ?disabled=${solarOff}
            @change=${(e: Event) => {
              const event = (e.target as HTMLSelectElement).value as SunEventKind;
              this._patch({
                sunEvent: { event, elevation: event === "elevation" ? (sunEvent?.elevation ?? 0) : null, direction: event === "elevation" ? (sunEvent?.direction ?? "setting") : null },
              });
            }}
          >
            ${!sunEvent ? html`<option selected disabled value="">${solarOff ? "—" : "Mixed"}</option>` : nothing}
            ${(Object.keys(SUN_EVENT_LABELS) as SunEventKind[]).map(
              (ev) => html`<option value=${ev} ?selected=${sunEvent?.event === ev}>${SUN_EVENT_LABELS[ev]}</option>`,
            )}
          </select>
        </label>
        ${sunEvent?.event === "elevation" && !solarOff
          ? html`<div class="row nowrap">
              <label class="field grow">
                <span class="label">Elevation (°)</span>
                <input
                  type="number"
                  min="-18"
                  max="90"
                  step="0.5"
                  .value=${String(sunEvent.elevation ?? 0)}
                  @change=${(e: Event) => this._patch({ sunEvent: { ...sunEvent, elevation: Math.max(-18, Math.min(90, num(e) ?? 0)) } })}
                />
              </label>
              <div class="field">
                <span class="label" id="bk-dir">Direction</span>
                <div class="segmented" role="group" aria-labelledby="bk-dir">
                  ${(["rising", "setting"] as Direction[]).map(
                    (d) => html`<button aria-pressed=${sunEvent.direction === d} @click=${() => this._patch({ sunEvent: { ...sunEvent, direction: d } })}>
                      ${d === "rising" ? "Rising" : "Setting"}
                    </button>`,
                  )}
                </div>
              </div>
            </div>`
          : nothing}
        <div class="row nowrap">
          <label class="field grow">
            ${this._label("Offset (min)", p.offsetMinutes !== undefined, solarOff ? "" : sharedText(sum.offset, (v) => `${v}`))}
            <input
              type="number"
              step="5"
              min="-720"
              max="720"
              ?disabled=${solarOff}
              placeholder=${sum.offset.mixed ? "Mixed" : ""}
              .value=${p.offsetMinutes !== undefined ? String(p.offsetMinutes) : !solarOff && !sum.offset.mixed ? String(sum.offset.value) : ""}
              @change=${(e: Event) => this._patch({ offsetMinutes: num(e) })}
            />
          </label>
          <label class="field grow">
            ${this._label("Compression (%)", p.compression !== undefined, solarOff ? "" : sharedText(sum.compression, (v) => `${v}%`))}
            <input
              type="number"
              step="1"
              min="0"
              max="100"
              ?disabled=${solarOff}
              placeholder=${sum.compression.mixed ? "Mixed" : ""}
              .value=${p.compression !== undefined ? String(p.compression) : !solarOff && !sum.compression.mixed ? String(sum.compression.value) : ""}
              @change=${(e: Event) => {
                const v = num(e);
                this._patch({ compression: v === undefined ? undefined : Math.max(0, Math.min(100, v)) });
              }}
            />
          </label>
        </div>
        <div class="field">
          ${this._label("Clamp Window", clampTouched, solarOff ? "" : sum.clamp.mixed ? "Mixed" : "")}
          <div class="segmented" role="group" aria-label="Clamp Window">
            <button ?disabled=${solarOff} aria-pressed=${!solarOff && clamp === null} @click=${() => this._patch({ clamp: null })}>None</button>
            <button
              ?disabled=${solarOff}
              aria-pressed=${!solarOff && !!clamp}
              @click=${() => !clamp && this._patch({ clamp: { earliest: null, latest: null } })}
            >
              Clamp
            </button>
          </div>
          ${clamp && !solarOff
            ? html`<div class="row nowrap">
                <label class="field grow">
                  <span class="label">Earliest</span>
                  <input
                    type="time"
                    step="60"
                    .value=${clamp.earliest ?? ""}
                    @change=${(e: Event) => this._patch({ clamp: { ...clamp, earliest: (e.target as HTMLInputElement).value.slice(0, 5) || null } })}
                  />
                </label>
                <label class="field grow">
                  <span class="label">Latest</span>
                  <input
                    type="time"
                    step="60"
                    .value=${clamp.latest ?? ""}
                    @change=${(e: Event) => this._patch({ clamp: { ...clamp, latest: (e.target as HTMLInputElement).value.slice(0, 5) || null } })}
                  />
                </label>
              </div>`
            : nothing}
        </div>
      </div>
    </fieldset>`;
  }

  private _renderTransition(sum: ReturnType<typeof summarize>) {
    const p = this._kf;
    const kind = p.transitionKind ?? (sum.transitionKind.mixed ? undefined : sum.transitionKind.value);
    const easing = p.easing ?? (sum.easing.mixed ? undefined : sum.easing.value);
    const check = (label: string, help: string, value: boolean | undefined, s: Shared<boolean>, set: (v: boolean) => void) => html`<label
      class="check"
    >
      <input
        type="checkbox"
        .checked=${value ?? (!s.mixed && !!s.value)}
        .indeterminate=${value === undefined && s.mixed}
        @change=${(e: Event) => set((e.target as HTMLInputElement).checked)}
      />
      <span class="text">
        <span class=${value !== undefined ? "touched-text" : ""}>${label}${value === undefined && s.mixed ? html` <span class="muted">· Mixed</span>` : nothing}</span>
        <span class="small muted">${help}</span>
      </span>
    </label>`;
    return html`<fieldset class="stack">
      <legend>Transition &amp; power</legend>
      <div class="field">
        ${this._label("Transition", !!p.transitionKind, sum.transitionKind.mixed ? "Mixed" : "", "bk-tr")}
        <div class="segmented" role="group" aria-labelledby="bk-tr">
          ${(["blend", "fade"] as TransitionKind[]).map(
            (t) => html`<button aria-pressed=${kind === t} @click=${() => this._patch({ transitionKind: t })}>${t === "blend" ? "Blend" : "Fade"}</button>`,
          )}
        </div>
      </div>
      <label class="field">
        ${this._label("Fade (minutes)", p.fadeMinutes !== undefined, sharedText(sum.fadeMinutes, (v) => `${v}`))}
        <input
          type="number"
          min="0.5"
          max="720"
          step="0.5"
          placeholder=${sum.fadeMinutes.mixed ? "Mixed" : ""}
          .value=${p.fadeMinutes !== undefined ? String(p.fadeMinutes) : sum.fadeMinutes.mixed ? "" : String(sum.fadeMinutes.value)}
          @change=${(e: Event) => {
            const v = num(e);
            this._patch({ fadeMinutes: v === undefined ? undefined : Math.max(0.5, v) });
          }}
        />
      </label>
      <label class="field">
        ${this._label("Easing Curve", !!p.easing, sum.easing.mixed ? "Mixed" : "")}
        <select @change=${(e: Event) => this._patch({ easing: (e.target as HTMLSelectElement).value as EasingPreset })}>
          ${!easing || easing === "custom" ? html`<option selected disabled value="">${easing === "custom" ? "Custom" : "Mixed"}</option>` : nothing}
          ${(Object.keys(EASING_LABELS) as EasingPreset[]).map((e) => html`<option value=${e} ?selected=${easing === e}>${EASING_LABELS[e]}</option>`)}
        </select>
      </label>
      ${check("Auto On", "Switch the Light Group on at the keyframe, even if it was off.", p.autoOn, sum.autoOn, (v) => this._patch({ autoOn: v }))}
      ${check("Reset Dimmer", "Return the Dimmer Level to neutral and end any Manual Hold.", p.resetDimmer, sum.resetDimmer, (v) =>
        this._patch({ resetDimmer: v }),
      )}
    </fieldset>`;
  }

  private _modeSwitch(id: string, mode: Mode, set: (m: Mode) => void) {
    return html`<div class="segmented small-seg" role="group" aria-labelledby=${id}>
      <button aria-pressed=${mode === "absolute"} @click=${() => set("absolute")}>Absolute</button>
      <button aria-pressed=${mode === "relative"} @click=${() => set("relative")}>Relative</button>
    </div>`;
  }

  private _replaceBox(checked: boolean, set: (v: boolean) => void) {
    return html`<label class="check compact">
      <input type="checkbox" .checked=${checked} @change=${(e: Event) => set((e.target as HTMLInputElement).checked)} />
      <span class="small">Also replace per-light values</span>
    </label>`;
  }

  private _renderLights(sum: ReturnType<typeof summarize>) {
    const onValue = this._on;
    return html`<fieldset class="stack">
      <legend>Light values</legend>
      <span class="small muted">Absolute sets the Scene Default; Relative changes the Scene Default and every per-light value that is set.</span>
      <div class="field">
        ${this._label("Power", onValue !== undefined, sharedText(sum.on, (v) => (v === false ? "Off" : v ? "On" : "Not set")), "bk-on")}
        <div class="segmented" role="group" aria-labelledby="bk-on">
          <button aria-pressed=${onValue === true} @click=${() => (this._on = onValue === true ? undefined : true)}>On</button>
          <button aria-pressed=${onValue === false} @click=${() => (this._on = onValue === false ? undefined : false)}>Off</button>
        </div>
        ${onValue !== undefined ? this._replaceBox(this._onReplace, (v) => (this._onReplace = v)) : nothing}
      </div>

      <div class="field">
        <div class="row nowrap between">
          ${this._label("Brightness", this._b !== undefined, this._bMode === "absolute" ? sharedText(sum.brightness, (v) => (v === null ? "Not set" : `${v}%`)) : "", "bk-b")}
          ${this._modeSwitch("bk-b", this._bMode, (m) => {
            this._bMode = m;
            this._b = undefined;
          })}
        </div>
        <div class="row nowrap">
          <input
            type="number"
            aria-labelledby="bk-b"
            min=${this._bMode === "absolute" ? 1 : -99}
            max=${this._bMode === "absolute" ? 100 : 400}
            step="1"
            placeholder=${this._bMode === "absolute" ? (sum.brightness.mixed ? "Mixed" : "1–100") : "e.g. −20"}
            .value=${this._b !== undefined ? String(this._b) : ""}
            @input=${(e: Event) => (this._b = num(e))}
          />
          <span class="unit">%</span>
        </div>
        ${this._bMode === "relative"
          ? html`<span class="small muted">Proportional: −20 % multiplies by 0.8. Results stay within 1–100 %, so no light is switched off.</span>`
          : this._b !== undefined
            ? this._replaceBox(this._bReplace, (v) => (this._bReplace = v))
            : nothing}
      </div>

      <div class="field">
        <div class="row nowrap between">
          ${this._label("Colour temperature", this._k !== undefined, this._kMode === "absolute" ? sharedText(sum.kelvin, (v) => (v === null ? "Not set" : `${v} K`)) : "", "bk-k")}
          ${this._modeSwitch("bk-k", this._kMode, (m) => {
            this._kMode = m;
            this._k = undefined;
          })}
        </div>
        <div class="row nowrap">
          <input
            type="number"
            aria-labelledby="bk-k"
            min=${this._kMode === "absolute" ? 1000 : -5000}
            max=${this._kMode === "absolute" ? 10000 : 5000}
            step="50"
            placeholder=${this._kMode === "absolute" ? (sum.kelvin.mixed ? "Mixed" : "e.g. 2700") : "e.g. −300"}
            .value=${this._k !== undefined ? String(this._k) : ""}
            @input=${(e: Event) => (this._k = num(e))}
          />
          <span class="unit">K</span>
        </div>
        ${this._kMode === "relative"
          ? html`<span class="small muted">Each light is held within its own colour temperature range. Colours (RGB) are not changed.</span>`
          : this._k !== undefined
            ? html`<span class="small muted">Replaces a colour (RGB) in the Scene Default.</span>${this._replaceBox(this._kReplace, (v) => (this._kReplace = v))}`
            : nothing}
      </div>
    </fieldset>`;
  }

  private _renderShared(shared: ReturnType<typeof sharedScenes>) {
    return html`<div class="shared stack">
      <h4>Shared Scenes</h4>
      <span class="small muted">These Scenes are also used by keyframes that are not selected. Choose what a change to the light values does.</span>
      ${shared.map((s) => {
        const key = sceneKey(s.groupId, s.sceneId);
        const choice = this._choices[key] ?? "selected";
        const group = this.groups[s.groupId];
        const others = s.others.map((r) => {
          const kf = getKeyframe(this.groups, r)!;
          const tl = group.timelines[r.timelineId];
          const sameTimeline = s.selected.some((x) => x.timelineId === r.timelineId);
          return `${s.groupName} ${keyframeTimeLabel(kf)}${sameTimeline ? "" : ` (${tl.name})`}`;
        });
        const copy = copyName(group, s.sceneName, s.selected.map((r) => getKeyframe(this.groups, r)!));
        const name = `shared-${refKey(s.selected[0])}`;
        return html`<div class="shared-item">
          <div><strong>“${s.sceneName}”</strong> <span class="muted">in ${s.groupName}</span></div>
          <div class="small">Also uses this Scene: ${others.join(", ")}</div>
          <div class="row">
            <label class="radio">
              <input
                type="radio"
                name=${name}
                .checked=${choice === "selected"}
                @change=${() => (this._choices = { ...this._choices, [key]: "selected" })}
              />
              <span>Only the selected keyframes <span class="muted small">(copy as “${copy}”)</span></span>
            </label>
            <label class="radio">
              <input
                type="radio"
                name=${name}
                .checked=${choice === "everywhere"}
                @change=${() => (this._choices = { ...this._choices, [key]: "everywhere" })}
              />
              <span>Change everywhere</span>
            </label>
          </div>
        </div>`;
      })}
    </div>`;
  }

  private _noteList(notes: LightNote[]) {
    const byScene = new Map<string, LightNote[]>();
    for (const n of notes) {
      const k = `${n.groupName} · ${n.sceneName}`;
      byScene.set(k, [...(byScene.get(k) ?? []), n]);
    }
    return [...byScene].map(
      ([where, ns]) => html`<li><span class="muted">${where}:</span> ${ns.map((n) => `${n.lightName} (${n.detail})`).join(", ")}</li>`,
    );
  }

  private _renderNotes(result: BulkResult) {
    const n = result.notes;
    const items: TemplateResult[] = [];
    for (const k of n.kept) {
      items.push(html`<div>
        <strong>Keep their own ${LIGHT_PROPERTY_LABELS[k.property]}</strong> (tick “Also replace per-light values” to change them too):
        <ul>${this._noteList(k.notes)}</ul>
      </div>`);
    }
    for (const r of n.replaced) {
      items.push(html`<div>
        <strong>Lose their own ${LIGHT_PROPERTY_LABELS[r.property]}</strong> and follow the Scene Default:
        <ul>${this._noteList(r.notes)}</ul>
      </div>`);
    }
    if (n.clamped.length) {
      items.push(html`<div>
        <strong>Held at the light’s own colour temperature range:</strong>
        <ul>${this._noteList(n.clamped)}</ul>
      </div>`);
    }
    if (n.rgbSkipped.length) {
      items.push(html`<div>
        <strong>${n.rgbSkipped.length} colour setting${n.rgbSkipped.length === 1 ? "" : "s"} not changed</strong>
        (${n.rgbSkipped.length === 1 ? "it uses" : "they use"} a colour, not a colour temperature):
        <ul>${this._noteList(n.rgbSkipped)}</ul>
      </div>`);
    }
    if (n.copies.length) {
      items.push(html`<div>
        <strong>New Scene${n.copies.length === 1 ? "" : "s"}:</strong>
        <ul>
          ${n.copies.map((c) => html`<li><span class="muted">${c.groupName}:</span> “${c.to}”, a copy of “${c.from}”</li>`)}
        </ul>
      </div>`);
    }
    return items.length ? html`<div class="notes small">${items}</div>` : nothing;
  }

  private _renderReport(rows: ChangeRow[]) {
    return html`<div class="report stack">
      <div class="row">
        <h4>Last change</h4>
        <span class="spacer"></span>
        <button class="btn" @click=${() => fire(this, "bulk-undo")}>Undo last change</button>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Keyframe</th>
              <th>What</th>
              <th>Before</th>
              <th>After</th>
            </tr>
          </thead>
          <tbody>
            ${rows.map((row) =>
              row.changes.length
                ? row.changes.map(
                    (c, i) => html`<tr class=${i === 0 ? "first" : ""}>
                      ${i === 0 ? html`<th scope="row" rowspan=${row.changes.length}>${row.groupName} ${row.keyframe}</th>` : nothing}
                      <td>${c.label}</td>
                      <td class="before">${c.before}</td>
                      <td class="after">${c.after}</td>
                    </tr>`,
                  )
                : html`<tr class="first">
                    <th scope="row">${row.groupName} ${row.keyframe}</th>
                    <td colspan="3" class="muted">No change</td>
                  </tr>`,
            )}
          </tbody>
        </table>
      </div>
    </div>`;
  }

  static override styles = [
    sharedStyles,
    css`
      :host {
        display: block;
      }
      .head h3 {
        margin-right: 2px;
      }
      .chips {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
      }
      .chip {
        display: inline-flex;
        align-items: center;
        gap: 2px;
        font-size: 12px;
        padding: 2px 2px 2px 10px;
        border-radius: 14px;
        background: color-mix(in srgb, var(--kl-primary) 14%, transparent);
        max-width: 100%;
      }
      .chip.solar {
        background: color-mix(in srgb, var(--kl-warning) 18%, transparent);
      }
      .chip > span {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .chip-x {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 24px;
        height: 24px;
        border: none;
        border-radius: 50%;
        padding: 0;
        background: transparent;
        cursor: pointer;
        color: var(--kl-text-2);
        flex: none;
      }
      .chip-x:hover {
        background: color-mix(in srgb, currentColor 14%, transparent);
      }
      .grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr));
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
      .label .current {
        font-weight: 400;
      }
      .label.touched,
      .touched-text {
        color: var(--kl-primary);
      }
      .label.touched::before,
      .touched-text::before {
        content: "● ";
      }
      .nowrap {
        flex-wrap: nowrap;
      }
      .between {
        justify-content: space-between;
      }
      .grow {
        flex: 1;
        min-width: 0;
      }
      .unit {
        color: var(--kl-text-2);
        min-width: 14px;
      }
      .solar.off {
        opacity: 0.7;
      }
      input:disabled,
      select:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
      .small-seg {
        flex-wrap: nowrap;
        flex: none;
        align-self: center;
      }
      .between > .label {
        min-width: 0;
      }
      .small-seg button {
        min-height: 28px;
        font-size: 12px;
        padding: 0 10px;
      }
      .check.compact {
        padding: 2px 0;
        align-items: center;
      }
      .radio {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        cursor: pointer;
        padding: 4px 0;
      }
      .shared {
        gap: 8px;
        border-top: 1px solid var(--kl-divider);
        padding-top: 12px;
      }
      .shared-item {
        display: flex;
        flex-direction: column;
        gap: 2px;
        padding: 8px 10px;
        border-radius: 8px;
        background: color-mix(in srgb, var(--kl-surface) 55%, transparent);
      }
      .notes {
        display: flex;
        flex-direction: column;
        gap: 6px;
        padding: 8px 10px;
        border-radius: 8px;
        background: color-mix(in srgb, var(--kl-warning) 10%, transparent);
      }
      .notes ul {
        margin: 2px 0 0;
        padding-left: 18px;
      }
      .actions {
        justify-content: flex-end;
      }
      .report {
        gap: 8px;
        border-top: 1px solid var(--kl-divider);
        padding-top: 12px;
      }
      .table-wrap {
        overflow-x: auto;
      }
      table {
        border-collapse: collapse;
        width: 100%;
        font-size: 13px;
      }
      th,
      td {
        text-align: left;
        padding: 4px 8px;
        vertical-align: top;
      }
      thead th {
        font-size: 12px;
        font-weight: 500;
        color: var(--kl-text-2);
        border-bottom: 1px solid var(--kl-divider);
      }
      tbody th {
        font-weight: 500;
        white-space: nowrap;
      }
      tr.first > * {
        border-top: 1px solid var(--kl-divider);
      }
      td.before {
        color: var(--kl-text-2);
      }
      td.after {
        font-weight: 500;
      }
    `,
  ];
}

define("kl-bulk-edit-panel", KlBulkEditPanel);
