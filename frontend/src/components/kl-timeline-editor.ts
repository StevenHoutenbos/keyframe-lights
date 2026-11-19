import { LitElement, css, html, nothing, type PropertyValues } from "lit";
import { property, state } from "lit/decorators.js";

import { errorCode, errorMessage, evaluateTimeline } from "../api";
import { newClockKeyframe, newSolarKeyframe, newTimeline } from "../defaults";
import { icon, mdiAlert, mdiAlertCircle, mdiChevronRight, mdiClockOutline, mdiCopy, mdiDelete, mdiMinus, mdiPlus, mdiWeatherSunny } from "../icons";
import { sharedStyles } from "../styles";
import type {
  EvaluateResponse,
  GroupStatus,
  HomeAssistant,
  Keyframe,
  LightGroup,
  LightInfo,
  Location,
  Timeline,
  ValidationIssue,
} from "../types";
import {
  WEEKDAYS_LONG,
  WEEKDAYS_SHORT,
  askConfirm,
  cssRgb,
  dateFromDayOfYear,
  dayOfYear,
  daysInYear,
  debounce,
  define,
  describeSetting,
  fire,
  formatClock,
  formatDate,
  isError,
  newId,
  nowInZone,
  parseClock,
  produce,
  weekdayOf,
} from "../util";
import type { SelectionDetail } from "./kl-group-editor";
import type { KeyframeChange } from "./kl-keyframe-inspector";
import { deleteNote } from "../timeline-selection";
import type { MoveDetail } from "./kl-timeline-track";

import "./kl-keyframe-inspector";
import "./kl-play-day";
import "./kl-timeline-track";

const ZOOMS = [1, 2, 3, 4, 6, 8];

/** Per-browser memory of whether the Timelines card shows the name and weekday fields. */
const TIMELINES_EXPANDED_KEY = "keyframe-lights:timelines-expanded";
const WEEKDAY_CODES = new Set(["weekday_gap", "weekday_overlap"]);

function loadTimelinesExpanded(): boolean {
  try {
    return localStorage.getItem(TIMELINES_EXPANDED_KEY) === "1";
  } catch {
    return false;
  }
}

/** Timelines with weekday assignment, the 24 h track and the keyframe inspector. */
export class KlTimelineEditor extends LitElement {
  @property({ attribute: false }) hass?: HomeAssistant;
  @property({ attribute: false }) group!: LightGroup;
  @property({ attribute: false }) lights: LightInfo[] = [];
  @property({ attribute: false }) location?: Location;
  @property({ attribute: false }) issues: ValidationIssue[] = [];
  @property({ attribute: false }) status?: GroupStatus;
  @property({ attribute: false }) selectedTimelineId: string | null = null;
  @property({ attribute: false }) selectedKeyframeId: string | null = null;
  @property({ type: Boolean }) narrow = false;

  @state() private _date = "";
  @state() private _today = "";
  @state() private _nowMinute = 0;
  @state() private _cursor: number | null = null;
  @state() private _zoom = 1;
  @state() private _evaluation: EvaluateResponse | null = null;
  @state() private _evalError: { code?: string; message: string } | null = null;
  @state() private _evaluating = false;
  @state() private _timelinesExpanded = loadTimelinesExpanded();
  /** Minute shown by a running Play day, else null. */
  @state() private _playMinute: number | null = null;

  private _evalKey = "";
  private _sortKeys = new Map<string, number>();
  private _pendingSort: string | null = null;
  private _evalSeq = 0;
  private _clock?: number;
  private _evaluateSoon = debounce(() => void this._evaluate(), 250);
  private _weekdayIssueKey = "";

  override connectedCallback() {
    super.connectedCallback();
    this._tick();
    if (!this._date) this._date = this._today;
    if (this.narrow) this._zoom = 3;
    this._clock = window.setInterval(() => this._tick(), 30_000);
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    window.clearInterval(this._clock);
    this._evaluateSoon.cancel();
  }

  private _tick() {
    const now = nowInZone(this.location?.time_zone ?? this.hass?.config?.time_zone);
    this._today = now.date;
    this._nowMinute = now.minute;
  }

  // --- selection -----------------------------------------------------------------

  private get _timeline(): Timeline | undefined {
    const timelines = this.group.timelines;
    if (this.selectedTimelineId && timelines[this.selectedTimelineId]) return timelines[this.selectedTimelineId];
    const wd = weekdayOf(this._date || this._today);
    return Object.values(timelines).find((t) => t.weekdays.includes(wd)) ?? Object.values(timelines)[0];
  }

  private get _keyframe(): Keyframe | undefined {
    return this._timeline?.keyframes.find((k) => k.id === this.selectedKeyframeId);
  }

  private _select(detail: SelectionDetail) {
    fire<SelectionDetail>(this, "selection-changed", detail);
  }

  /** Jump to the Scenes tab with this keyframe's Scene selected. */
  private _openKeyframeScene(keyframeId: string) {
    const keyframe = this._timeline?.keyframes.find((k) => k.id === keyframeId);
    if (!keyframe || !this.group.scenes[keyframe.scene_id]) return;
    this._select({ tab: "scenes", sceneId: keyframe.scene_id });
  }

  // --- evaluation --------------------------------------------------------------------

  protected override willUpdate(changed: PropertyValues<this>) {
    if (changed.has("location") && this.location) this._tick();
    this._expandForWeekdayIssues();
  }

  protected override updated() {
    const timeline = this._timeline;
    if (!timeline || !this.hass || !this._date) return;
    const key = `${timeline.id}|${this._date}|${JSON.stringify(this.group)}`;
    if (key !== this._evalKey) {
      this._evalKey = key;
      this._evaluateSoon();
    }
  }

  private async _evaluate() {
    const timeline = this._timeline;
    if (!timeline || !this.hass) return;
    const seq = ++this._evalSeq;
    this._evaluating = true;
    try {
      const res = await evaluateTimeline(this.hass, this.group, timeline.id, this._date, 5);
      if (seq !== this._evalSeq) return;
      this._evaluation = res;
      this._evalError = null;
      for (const k of res.keyframes) {
        const e = parseClock(k.span.earliest);
        const l = parseClock(k.span.latest);
        if (e !== null && l !== null) this._sortKeys.set(k.keyframe_id, (e + l) / 2);
      }
      this._applyPendingSort();
    } catch (err) {
      if (seq !== this._evalSeq) return;
      this._evaluation = null;
      this._evalError = { code: errorCode(err), message: errorMessage(err) };
    } finally {
      if (seq === this._evalSeq) this._evaluating = false;
    }
  }

  // --- Timelines card ---------------------------------------------------------------

  private _toggleTimelines() {
    this._timelinesExpanded = !this._timelinesExpanded;
    try {
      localStorage.setItem(TIMELINES_EXPANDED_KEY, this._timelinesExpanded ? "1" : "0");
    } catch {
      // Storage unavailable (private mode, blocked): the state just isn't remembered.
    }
  }

  /** Expand the Timelines card when a new weekday_gap/weekday_overlap issue concerns the selected Timeline. */
  private _expandForWeekdayIssues() {
    const id = this._timeline?.id;
    const relevant = this.issues
      .filter((i) => WEEKDAY_CODES.has(i.code) && (!i.timeline_id || i.timeline_id === id))
      .map((i) => `${i.code}|${i.timeline_id ?? ""}|${i.message}`)
      .join("\n");
    const key = relevant ? `${id}\n${relevant}` : "";
    if (key && key !== this._weekdayIssueKey) this._timelinesExpanded = true;
    this._weekdayIssueKey = key;
  }

  // --- edits ----------------------------------------------------------------------------

  private _change(fn: (g: LightGroup) => void) {
    fire(this, "group-changed", produce(this.group, fn));
  }

  private _changeTimeline(fn: (t: Timeline, g: LightGroup) => void) {
    const id = this._timeline?.id;
    if (!id) return;
    this._change((g) => fn(g.timelines[id], g));
  }

  /**
   * Where a keyframe belongs in Timeline order: its clock_time, or for a Solar
   * Keyframe the middle of its Yearly Span (unaffected by Pinning). Null while a
   * Solar Keyframe hasn't been evaluated yet.
   */
  private _sortKey(kf: Keyframe): number | null {
    if (kf.kind === "clock") return parseClock(kf.clock_time);
    return this._sortKeys.get(kf.id) ?? null;
  }

  /** Keyframes sorted into time order (ones without a known position keep their slot). */
  private _sorted(keyframes: Keyframe[]): Keyframe[] {
    const items = keyframes.map((k, i) => ({ k, i, m: this._sortKey(k) }));
    let last = -1;
    for (const item of items) {
      if (item.m === null) item.m = last;
      else last = item.m;
    }
    return items.sort((a, b) => a.m! - b.m! || a.i - b.i).map((x) => x.k);
  }

  private get _outOfOrder(): boolean {
    const kfs = this._timeline?.keyframes ?? [];
    return this._sorted(kfs).some((k, i) => k !== kfs[i]);
  }

  /** After a Solar Keyframe was added or re-anchored, sort once its new position is known. */
  private _applyPendingSort() {
    const id = this._pendingSort;
    const timeline = this._timeline;
    if (!id || !timeline || !this._sortKeys.has(id)) return;
    this._pendingSort = null;
    const sorted = this._sorted(timeline.keyframes);
    if (sorted.some((k, i) => k !== timeline.keyframes[i])) {
      this._changeTimeline((t) => (t.keyframes = this._sorted(t.keyframes)));
    }
  }

  private _onMove(ev: CustomEvent<MoveDetail>) {
    const { keyframeId, minute, final } = ev.detail;
    this._changeTimeline((t) => {
      const kf = t.keyframes.find((k) => k.id === keyframeId);
      if (!kf || kf.kind !== "clock") return;
      kf.clock_time = formatClock(minute);
      if (final) t.keyframes = this._sorted(t.keyframes);
    });
  }

  private _onKeyframeChanged(ev: CustomEvent<KeyframeChange>) {
    const { keyframe, reorder } = ev.detail;
    this._changeTimeline((t) => {
      t.keyframes = t.keyframes.map((k) => (k.id === keyframe.id ? keyframe : k));
      if (reorder && keyframe.kind === "clock") t.keyframes = this._sorted(t.keyframes);
    });
    if (reorder && keyframe.kind === "solar") {
      // Its new position is only known after the next evaluation.
      this._sortKeys.delete(keyframe.id);
      this._pendingSort = keyframe.id;
    }
  }

  private _defaultSceneId(): string {
    const prev = this._keyframe?.scene_id;
    return prev ?? Object.keys(this.group.scenes)[0] ?? "";
  }

  private _addClock(minute?: number) {
    const at = minute ?? this._cursor ?? (this._date === this._today ? Math.round(this._nowMinute / 5) * 5 : 720);
    const kf = newClockKeyframe(this._defaultSceneId(), formatClock(at));
    this._changeTimeline((t) => (t.keyframes = this._sorted([...t.keyframes, kf])));
    this._select({ keyframeId: kf.id });
  }

  private _addSolar() {
    const kf = newSolarKeyframe(this._defaultSceneId());
    // Its position is unknown until evaluated: append now, sort into place afterwards.
    this._pendingSort = kf.id;
    this._changeTimeline((t) => t.keyframes.push(kf));
    this._select({ keyframeId: kf.id });
  }

  private async _deleteKeyframe(id: string) {
    const kf = this._timeline?.keyframes.find((k) => k.id === id);
    if (!kf) return;
    this._changeTimeline((t) => (t.keyframes = t.keyframes.filter((k) => k.id !== id)));
    this._select({ keyframeId: null });
  }

  private _toggleWeekday(day: number) {
    const timeline = this._timeline;
    if (!timeline) return;
    this._change((g) => {
      const t = g.timelines[timeline.id];
      if (t.weekdays.includes(day)) {
        t.weekdays = t.weekdays.filter((d) => d !== day);
      } else {
        for (const other of Object.values(g.timelines)) other.weekdays = other.weekdays.filter((d) => d !== day);
        t.weekdays = [...t.weekdays, day].sort((a, b) => a - b);
      }
    });
  }

  private _addTimeline() {
    const covered = new Set(Object.values(this.group.timelines).flatMap((t) => t.weekdays));
    const free = [0, 1, 2, 3, 4, 5, 6].filter((d) => !covered.has(d));
    const t = newTimeline(`Timeline ${Object.keys(this.group.timelines).length + 1}`, free);
    const sceneId = Object.keys(this.group.scenes)[0];
    if (sceneId) t.keyframes = [newClockKeyframe(sceneId, "07:00")];
    this._change((g) => (g.timelines[t.id] = t));
    this._select({ timelineId: t.id, keyframeId: null });
    this._timelinesExpanded = true;
  }

  private _duplicateTimeline(timeline: Timeline) {
    const copy: Timeline = {
      ...structuredClone(timeline),
      id: newId(),
      name: `${timeline.name} (copy)`,
      weekdays: [],
    };
    copy.keyframes = copy.keyframes.map((k) => ({ ...k, id: newId() }));
    this._change((g) => (g.timelines[copy.id] = copy));
    this._select({ timelineId: copy.id, keyframeId: null });
    this._timelinesExpanded = true;
  }

  private async _deleteTimeline(timeline: Timeline) {
    const ok = await askConfirm(this, {
      heading: `Delete Timeline “${timeline.name}”?`,
      message: [
        timeline.weekdays.length
          ? `${timeline.weekdays.map((d) => WEEKDAYS_LONG[d]).join(", ")} will need another Timeline before you can save.`
          : "It is not assigned to any day.",
        deleteNote(this.status, timeline.id),
      ]
        .filter(Boolean)
        .join(" "),
      confirmLabel: "Delete",
      danger: true,
    });
    if (!ok) return;
    this._change((g) => delete g.timelines[timeline.id]);
    this._select({ timelineId: null, keyframeId: null });
  }

  // --- render ------------------------------------------------------------------------------

  protected override render() {
    const timelines = Object.values(this.group.timelines);
    const timeline = this._timeline;
    const covered = new Map<number, Timeline>();
    for (const t of timelines) for (const d of t.weekdays) covered.set(d, t);
    const uncovered = [0, 1, 2, 3, 4, 5, 6].filter((d) => !covered.has(d));
    const timelineIssues = timeline
      ? this.issues.filter((i) => i.timeline_id === timeline.id || (!i.timeline_id && !i.keyframe_ids?.length))
      : this.issues;
    const generalIssues = timelineIssues.filter((i) => !i.keyframe_ids?.length);
    const expanded = this._timelinesExpanded;

    return html`
      <section class="card stack">
        <div class="row">
          <h3>Timelines</h3>
          <span class="spacer"></span>
          <button class="btn" @click=${this._addTimeline}>${icon(mdiPlus, 18)} New Timeline</button>
          ${timeline
            ? html`<button
                class="icon-btn tl-toggle"
                aria-expanded=${expanded}
                aria-controls="tl-details"
                aria-label="Timeline name and days"
                title=${expanded ? "Hide Timeline name and days" : "Show Timeline name and days"}
                @click=${this._toggleTimelines}
              >
                ${icon(mdiChevronRight, 24)}
              </button>`
            : nothing}
        </div>
        <div class="tl-chips" role="listbox" aria-label="Timelines">
          ${timelines.map((t) => {
            const err = this.issues.some((i) => i.timeline_id === t.id && isError(i));
            return html`<button
              role="option"
              class="tl-chip ${err ? "error" : ""}"
              aria-selected=${t.id === timeline?.id}
              @click=${() => this._select({ timelineId: t.id, keyframeId: null })}
            >
              <span class="tl-name">${t.name || "Unnamed Timeline"}</span>
              <span class="tl-days small">${t.weekdays.length ? t.weekdays.map((d) => WEEKDAYS_SHORT[d]).join(" ") : "No days"}</span>
            </button>`;
          })}
        </div>

        ${timeline
          ? html`
              <div id="tl-details" class="tl-collapse ${expanded ? "open" : ""}" ?inert=${!expanded}>
                <div class="tl-clip">
                  <div class="tl-details stack">
                    <div class="row tl-edit">
                      <label class="field grow">
                        <span class="label">Timeline name</span>
                        <input
                          type="text"
                          .value=${timeline.name}
                          @input=${(e: Event) => this._changeTimeline((t) => (t.name = (e.target as HTMLInputElement).value))}
                        />
                      </label>
                      <button class="icon-btn" title="Duplicate Timeline" aria-label="Duplicate Timeline" @click=${() => this._duplicateTimeline(timeline)}>
                        ${icon(mdiCopy, 20)}
                      </button>
                      <button
                        class="icon-btn"
                        title="Delete Timeline"
                        aria-label="Delete Timeline"
                        ?disabled=${timelines.length <= 1}
                        @click=${() => this._deleteTimeline(timeline)}
                      >
                        ${icon(mdiDelete, 20)}
                      </button>
                    </div>
                    <div class="field">
                      <span class="label" id="wd-l">Days of the week</span>
                      <div class="weekdays" role="group" aria-labelledby="wd-l">
                        ${WEEKDAYS_SHORT.map((label, d) => {
                          const owner = covered.get(d);
                          const mine = owner?.id === timeline.id;
                          return html`<button
                            class="wd ${mine ? "mine" : owner ? "other" : "none"}"
                            aria-pressed=${mine}
                            aria-label="${WEEKDAYS_LONG[d]}${owner && !mine ? ` (now ${owner.name})` : ""}"
                            title=${owner && !mine ? `${WEEKDAYS_LONG[d]}: ${owner.name} — click to move here` : WEEKDAYS_LONG[d]}
                            @click=${() => this._toggleWeekday(d)}
                          >
                            ${label}
                          </button>`;
                        })}
                      </div>
                      ${uncovered.length
                        ? html`<span class="small warn-text">Not covered by any Timeline: ${uncovered.map((d) => WEEKDAYS_LONG[d]).join(", ")}</span>`
                        : html`<span class="small muted">Every day is covered by exactly one Timeline.</span>`}
                    </div>
                  </div>
                </div>
              </div>
            `
          : html`<p class="muted">No Timelines yet.</p>`}
        ${generalIssues.map(
          (i) => html`<div class="issue ${isError(i) ? "error" : "warning"}">
            ${icon(isError(i) ? mdiAlertCircle : mdiAlert, 18)}<span>${i.message}</span>
          </div>`,
        )}
      </section>

      ${timeline ? this._renderTrackCard(timeline) : nothing}
      ${timeline ? this._renderInspector(timeline) : nothing}
    `;
  }

  private _renderTrackCard(timeline: Timeline) {
    const year = Number((this._date || this._today).slice(0, 4));
    const doy = dayOfYear(this._date);
    const wd = weekdayOf(this._date);
    const assigned = timeline.weekdays.includes(wd);
    const language = this.hass?.locale?.language ?? this.hass?.language;
    const showNow = this._date === this._today;
    const issues = this.issues.filter((i) => i.timeline_id === timeline.id);
    const evalFailed = this._evalError?.code === "evaluation_failed";
    return html`
      <section class="card stack track-card">
        <div class="row controls">
          <div class="field date">
            <label class="label" for="date">Date: <strong class="date-text">${formatDate(this._date, language)}</strong>
              ${assigned ? nothing : html`<span class="warn-text"> — this Timeline isn’t assigned to ${WEEKDAYS_LONG[wd]}</span>`}
            </label>
            <div class="row nowrap">
              <input
                id="date"
                type="range"
                min="1"
                max=${daysInYear(year)}
                step="1"
                .value=${String(doy)}
                aria-valuetext=${formatDate(this._date, language)}
                @input=${(e: Event) => (this._date = dateFromDayOfYear(year, Number((e.target as HTMLInputElement).value)))}
              />
              <button class="btn" ?disabled=${this._date === this._today} @click=${() => (this._date = this._today)}>Today</button>
            </div>
          </div>
          <div class="row zoom" role="group" aria-label="Zoom">
            <button
              class="icon-btn"
              aria-label="Zoom out"
              title="Zoom out"
              ?disabled=${this._zoom <= ZOOMS[0]}
              @click=${() => (this._zoom = ZOOMS[Math.max(0, ZOOMS.indexOf(this._zoom) - 1)])}
            >
              ${icon(mdiMinus, 20)}
            </button>
            <span class="small muted zoom-level">${this._zoom}×</span>
            <button
              class="icon-btn"
              aria-label="Zoom in"
              title="Zoom in"
              ?disabled=${this._zoom >= ZOOMS[ZOOMS.length - 1]}
              @click=${() => (this._zoom = ZOOMS[Math.min(ZOOMS.length - 1, ZOOMS.indexOf(this._zoom) + 1)])}
            >
              ${icon(mdiPlus, 20)}
            </button>
          </div>
          <kl-play-day
            .hass=${this.hass}
            .group=${this.group}
            .timelineId=${timeline.id}
            .date=${this._date}
            @play-minute=${(e: CustomEvent<number | null>) => (this._playMinute = e.detail)}
          ></kl-play-day>
        </div>

        <kl-timeline-track
          .group=${this.group}
          .timeline=${timeline}
          .evaluation=${this._evaluation}
          .lights=${this.lights}
          .issues=${issues}
          .selectedKeyframeId=${this.selectedKeyframeId}
          .nowMinute=${showNow ? this._nowMinute : null}
          .cursorMinute=${this._cursor}
          .playMinute=${this._playMinute}
          .zoom=${this._zoom}
          @select-keyframe=${(e: CustomEvent<string>) => this._select({ keyframeId: e.detail })}
          @move-keyframe=${this._onMove}
          @cursor=${(e: CustomEvent<number>) => (this._cursor = e.detail)}
          @add-keyframe-at=${(e: CustomEvent<number>) => this._addClock(e.detail)}
          @open-keyframe-scene=${(e: CustomEvent<string>) => this._openKeyframeScene(e.detail)}
        ></kl-timeline-track>

        <div class="row">
          <button class="btn" @click=${() => this._addClock()} ?disabled=${!Object.keys(this.group.scenes).length}>
            ${icon(mdiClockOutline, 18)} Add Clock Keyframe
          </button>
          <button class="btn" @click=${() => this._addSolar()} ?disabled=${!Object.keys(this.group.scenes).length}>
            ${icon(mdiWeatherSunny, 18)} Add Solar Keyframe
          </button>
          ${this._outOfOrder
            ? html`<button class="btn" @click=${() => this._changeTimeline((t) => (t.keyframes = this._sorted(t.keyframes)))}>
                Sort keyframes by time
              </button>`
            : nothing}
          <span class="spacer"></span>
          <span class="small muted">
            ${this._evaluating ? "Updating preview…" : this.narrow ? "" : "Drag Clock Keyframes · double-click the track to add · double-click a keyframe to edit its Scene · click the strips to inspect"}
          </span>
        </div>
        ${this._evalError
          ? html`<div class="issue ${evalFailed ? "warning" : "error"}">
              ${icon(evalFailed ? mdiAlert : mdiAlertCircle, 18)}
              <span>
                ${evalFailed
                  ? "This draft can’t be previewed yet — fix the issues shown above to see the colour strips."
                  : `Preview unavailable: ${this._evalError.message}`}
              </span>
            </div>`
          : nothing}
        ${this._renderReadout()}
      </section>
    `;
  }

  private _renderReadout() {
    const samples = this._evaluation?.samples ?? [];
    if (!samples.length || !this.group.lights.length) return nothing;
    const minute = this._cursor ?? (this._date === this._today ? this._nowMinute : null);
    if (minute === null) return html`<p class="small muted readout-hint">Click the track to see each light’s values at that time.</p>`;
    let sample = samples[0];
    for (const s of samples) if (s.minute <= minute) sample = s;
    return html`
      <div class="readout">
        <div class="row">
          <strong>${formatClock(minute)}</strong>
          <span class="muted small">${this._cursor === null ? "now" : "cursor"}</span>
          ${this._cursor !== null
            ? html`<button class="btn small-btn" @click=${() => (this._cursor = null)}>Clear</button>`
            : nothing}
        </div>
        <ul role="list">
          ${this.group.lights.map((id) => {
            const v = sample.lights[id];
            const name = this.lights.find((l) => l.entity_id === id)?.name ?? id;
            return html`<li>
              <span class="swatch ${v && v.on !== false ? "" : "off"}" style=${v && v.on !== false ? `background:${cssRgb(v.display_rgb)}` : ""}></span>
              <span class="rname">${name}</span>
              <span class="muted small">${v ? describeSetting(v) : "—"}</span>
            </li>`;
          })}
        </ul>
      </div>
    `;
  }

  private _renderInspector(timeline: Timeline) {
    const kf = this._keyframe;
    if (!kf) {
      return html`<section class="card empty">
        ${timeline.keyframes.length ? "Select a keyframe on the track to edit it." : "This Timeline has no keyframes yet — add one above."}
      </section>`;
    }
    const resolved = this._evaluation?.keyframes.find((k) => k.keyframe_id === kf.id) ?? null;
    const language = this.hass?.locale?.language ?? this.hass?.language;
    return html`<section class="card">
      <kl-keyframe-inspector
        .keyframe=${kf}
        .group=${this.group}
        .resolved=${resolved}
        .index=${timeline.keyframes.indexOf(kf)}
        .dateLabel=${formatDate(this._date, language)}
        .issues=${this.issues.filter((i) => i.keyframe_ids?.includes(kf.id))}
        @keyframe-changed=${this._onKeyframeChanged}
        @delete-keyframe=${(e: CustomEvent<string>) => this._deleteKeyframe(e.detail)}
        @edit-scene=${(e: CustomEvent<string>) => this._select({ tab: "scenes", sceneId: e.detail })}
      ></kl-keyframe-inspector>
    </section>`;
  }

  static override styles = [
    sharedStyles,
    css`
      :host {
        display: flex;
        flex-direction: column;
        gap: 16px;
        min-width: 0;
      }
      p {
        margin: 0;
      }
      .grow {
        flex: 1;
      }
      .nowrap {
        flex-wrap: nowrap;
      }
      .tl-chips {
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
      }
      .tl-chip {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 2px;
        padding: 8px 14px;
        border-radius: 10px;
        border: 1px solid var(--kl-divider);
        background: transparent;
        cursor: pointer;
        text-align: left;
        min-width: 0;
        max-width: 100%;
      }
      .tl-chip[aria-selected="true"] {
        border-color: var(--kl-primary);
        background: color-mix(in srgb, var(--kl-primary) 12%, transparent);
      }
      .tl-chip.error {
        border-color: var(--kl-error);
      }
      .tl-name {
        font-weight: 500;
      }
      .tl-days {
        color: var(--kl-text-2);
      }
      .tl-toggle .icon {
        transform: rotate(90deg);
        transition: transform 0.18s ease;
      }
      .tl-toggle[aria-expanded="true"] .icon {
        transform: rotate(-90deg);
      }
      /* Collapses to zero height. The negative margins cancel the card's stack gap
         and the padding that keeps focus rings inside the clip box. */
      .tl-collapse {
        display: grid;
        grid-template-rows: 0fr;
        margin: -12px -4px 0;
        visibility: hidden;
        transition:
          grid-template-rows 0.18s ease,
          margin 0.18s ease,
          visibility 0s linear 0.18s;
      }
      .tl-collapse.open {
        grid-template-rows: 1fr;
        margin: -4px;
        visibility: visible;
        transition:
          grid-template-rows 0.18s ease,
          margin 0.18s ease,
          visibility 0s;
      }
      .tl-clip {
        min-height: 0;
        overflow: hidden;
      }
      .tl-details {
        padding: 4px;
      }
      @media (prefers-reduced-motion: reduce) {
        .tl-toggle .icon,
        .tl-collapse,
        .tl-collapse.open {
          transition: none;
        }
      }
      .tl-edit {
        flex-wrap: nowrap;
        align-items: flex-end;
      }
      .weekdays {
        display: flex;
        gap: 6px;
        flex-wrap: wrap;
      }
      .wd {
        width: 42px;
        height: 42px;
        border-radius: 50%;
        border: 1px solid var(--kl-divider);
        background: transparent;
        cursor: pointer;
        font-weight: 500;
      }
      @media (max-width: 420px) {
        .weekdays {
          gap: 4px;
        }
        .wd {
          width: 36px;
          height: 36px;
        }
      }
      .wd.mine {
        background: var(--kl-primary);
        color: var(--kl-on-primary);
        border-color: var(--kl-primary);
      }
      .wd.other {
        color: var(--kl-text-2);
        background: var(--kl-surface);
      }
      .wd.none {
        border: 2px dashed var(--kl-warning);
      }
      .warn-text {
        color: var(--kl-warning);
      }
      .controls {
        align-items: flex-end;
        flex-wrap: nowrap;
      }
      .date {
        flex: 1;
      }
      .date-text {
        color: var(--kl-text);
        font-weight: 500;
      }
      .zoom {
        flex: none;
        flex-wrap: nowrap;
        gap: 0;
      }
      .zoom-level {
        min-width: 24px;
        text-align: center;
      }
      @media (max-width: 600px) {
        .controls {
          flex-wrap: wrap;
        }
        .date {
          flex-basis: 100%;
        }
        .zoom {
          margin-left: auto;
        }
      }
      .readout ul {
        list-style: none;
        margin: 8px 0 0;
        padding: 0;
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(min(100%, 220px), 1fr));
        gap: 6px 16px;
      }
      .readout li {
        display: flex;
        align-items: center;
        gap: 8px;
        min-width: 0;
      }
      .rname {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        flex: 1;
        min-width: 0;
      }
      .small-btn {
        min-height: 28px;
        padding: 0 10px;
        font-size: 12px;
      }
    `,
  ];
}

define("kl-timeline-editor", KlTimelineEditor);
