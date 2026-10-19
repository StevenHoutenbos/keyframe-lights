import { LitElement, css, html, nothing, type PropertyValues } from "lit";
import { property, state } from "lit/decorators.js";

import { errorMessage, evaluateTimeline, saveGroup, validateGroup } from "../api";
import { applyBulk, refKey, selectMatching, type BulkResult, type ChangeRow, type KeyframeRef } from "../bulk-edit";
import { icon, mdiAlertCircle, mdiChevronRight } from "../icons";
import { sharedStyles } from "../styles";
import "./kl-bulk-edit-panel";
import type { BulkApplyDetail } from "./kl-bulk-edit-panel";
import type {
  Config,
  EvaluateResponse,
  GroupStatus,
  HomeAssistant,
  Keyframe,
  LightGroup,
  LightInfo,
  Location,
  StatusMap,
  Timeline,
  ValidationIssue,
} from "../types";
import {
  MINUTES_PER_DAY,
  cssRgb,
  dateFromDayOfYear,
  dayOfYear,
  daysInYear,
  debounce,
  define,
  fire,
  formatClock,
  formatDate,
  formatOffset,
  NO_CAPABILITIES,
  hasErrors,
  isError,
  keyframeAnchorLabel,
  nowInZone,
  parseClock,
  sceneName,
  toast,
  weekdayOf,
} from "../util";

const pct = (minute: number) => `${(minute / MINUTES_PER_DAY) * 100}%`;
const clampMinute = (m: number) => Math.max(0, Math.min(MINUTES_PER_DAY - 1, m));
/** Coarser than the Timeline editor: a whole house is many evaluations. */
const STEP_MINUTES = 10;

interface Drag {
  ref: KeyframeRef;
  pointerId: number;
  startX: number;
  /** Where the grabbed keyframe was when the drag started. */
  startMinute: number;
  moved: boolean;
  lane: HTMLElement;
  /** Plain click on a keyframe of a multi-selection: select only it, unless it is dragged. */
  collapse: boolean;
}

/** The state a bulk Apply can be undone to. */
interface LastApply {
  drafts: Record<string, LightGroup>;
  rows: ChangeRow[];
}

function clampText(earliest: string | null, latest: string | null): string {
  if (earliest && latest) return `${earliest}–${latest}`;
  return earliest ? `not before ${earliest}` : `not after ${latest}`;
}

/** The Active Timeline of `group` on `date` (by weekday). */
function activeTimeline(group: LightGroup, date: string): Timeline | undefined {
  const wd = weekdayOf(date);
  return Object.values(group.timelines).find((t) => t.weekdays.includes(wd));
}

/**
 * Whole-house overview: every Light Group's Active Timeline for one date on a
 * shared 24 h axis, with a thin colour strip per light. Keyframes can be dragged
 * (Clock Keyframes change their time, Solar Keyframes their offset from the Sun
 * Event); edits are kept as drafts per Light Group, validated, and saved together.
 * Cmd/Ctrl- or Shift-click selects several keyframes across Light Groups; the
 * selection is dragged together and bulk-edited in `kl-bulk-edit-panel`.
 */
export class KlHouseView extends LitElement {
  @property({ attribute: false }) hass?: HomeAssistant;
  @property({ attribute: false }) config!: Config;
  @property({ attribute: false }) lights: LightInfo[] = [];
  @property({ attribute: false }) status: StatusMap = {};
  @property({ attribute: false }) location?: Location;
  @property({ type: Boolean, reflect: true }) narrow = false;

  @state() private _date = "";
  @state() private _today = "";
  @state() private _nowMinute = 0;
  /** Edited Light Groups only; everything else comes from `config`. */
  @state() private _drafts: Record<string, LightGroup> = {};
  @state() private _evals: Record<string, EvaluateResponse | null> = {};
  @state() private _evalFailed: Record<string, boolean> = {};
  @state() private _issues: Record<string, ValidationIssue[]> = {};
  /** Selected keyframes, in the order they were selected. */
  @state() private _selection: KeyframeRef[] = [];
  /** Live shift of the selection being dragged, before the drafts are updated. */
  @state() private _dragDelta: number | null = null;
  @state() private _lastApply: LastApply | null = null;
  @state() private _saving = false;
  /** Where a dropped Solar Keyframe was put, until its re-evaluation arrives ("group/keyframe"). */
  @state() private _optimistic: Record<string, number> = {};

  private _drag?: Drag;
  /** Focus that follows a pointerdown must not change the selection. */
  private _pointerFocus = false;
  private _evalKeys: Record<string, string> = {};
  private _evalSeq: Record<string, number> = {};
  private _validateSeq: Record<string, number> = {};
  private _clock?: number;
  private _evaluateSoon = debounce(() => void this._evaluateStale(), 200);
  private _validateSoon = debounce(() => void this._validateDrafts(), 300);

  /** True while some Light Group has unsaved changes. */
  get dirty(): boolean {
    return Object.keys(this._drafts).length > 0;
  }

  override connectedCallback() {
    super.connectedCallback();
    this._tick();
    this._clock = window.setInterval(() => this._tick(), 30_000);
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    window.clearInterval(this._clock);
    this._evaluateSoon.cancel();
    this._validateSoon.cancel();
  }

  private _tick() {
    const now = nowInZone(this.location?.time_zone ?? this.hass?.config?.time_zone);
    if (this._date === "" || this._date === this._today) this._date = now.date;
    this._today = now.date;
    this._nowMinute = now.minute;
  }

  // --- data ------------------------------------------------------------------------

  private get _groups(): LightGroup[] {
    const ids = new Set([...Object.keys(this.config?.groups ?? {}), ...Object.keys(this._drafts)]);
    return [...ids]
      .map((id) => this._drafts[id] ?? this.config.groups[id])
      .filter((g): g is LightGroup => !!g)
      .sort((a, b) => a.name.localeCompare(b.name));
  }

  protected override willUpdate(changed: PropertyValues<this>) {
    if (changed.has("config")) {
      // Saved elsewhere (or just now): drop drafts that now match what is stored.
      const drafts = { ...this._drafts };
      for (const [id, draft] of Object.entries(drafts)) {
        const saved = this.config?.groups[id];
        if (!saved || JSON.stringify(saved) === JSON.stringify(draft)) delete drafts[id];
      }
      if (Object.keys(drafts).length !== Object.keys(this._drafts).length) this._drafts = drafts;
    }
  }

  protected override updated() {
    if (!this.hass || !this._date) return;
    let stale = false;
    for (const group of this._groups) {
      const timeline = activeTimeline(group, this._date);
      const key = `${timeline?.id}|${this._date}|${JSON.stringify(group)}`;
      if (this._evalKeys[group.id] !== key) stale = true;
    }
    if (stale) this._evaluateSoon();
  }

  private async _evaluateStale() {
    if (!this.hass) return;
    const hass = this.hass;
    const date = this._date;
    await Promise.all(
      this._groups.map(async (group) => {
        const timeline = activeTimeline(group, date);
        const key = `${timeline?.id}|${date}|${JSON.stringify(group)}`;
        if (this._evalKeys[group.id] === key) return;
        this._evalKeys[group.id] = key;
        const seq = (this._evalSeq[group.id] = (this._evalSeq[group.id] ?? 0) + 1);
        if (!timeline || !timeline.keyframes.length) {
          this._evals = { ...this._evals, [group.id]: null };
          return;
        }
        try {
          const res = await evaluateTimeline(hass, group, timeline.id, date, STEP_MINUTES);
          if (seq !== this._evalSeq[group.id]) return;
          this._evals = { ...this._evals, [group.id]: res };
          this._clearOptimistic(group.id);
          this._evalFailed = { ...this._evalFailed, [group.id]: false };
        } catch {
          if (seq !== this._evalSeq[group.id]) return;
          this._evalFailed = { ...this._evalFailed, [group.id]: true };
          this._clearOptimistic(group.id);
        }
      }),
    );
  }

  private _clearOptimistic(groupId: string) {
    const keys = Object.keys(this._optimistic).filter((k) => k.startsWith(`${groupId}/`));
    if (!keys.length) return;
    const next = { ...this._optimistic };
    for (const k of keys) delete next[k];
    this._optimistic = next;
  }

  private async _validateDrafts() {
    if (!this.hass) return;
    const hass = this.hass;
    await Promise.all(
      Object.values(this._drafts).map(async (group) => {
        const seq = (this._validateSeq[group.id] = (this._validateSeq[group.id] ?? 0) + 1);
        try {
          const res = await validateGroup(hass, group);
          if (seq === this._validateSeq[group.id]) this._issues = { ...this._issues, [group.id]: res.issues ?? [] };
        } catch (err) {
          if (seq === this._validateSeq[group.id]) {
            this._issues = {
              ...this._issues,
              [group.id]: [{ code: "invalid", message: errorMessage(err), severity: "error" } as ValidationIssue],
            };
          }
        }
      }),
    );
  }

  // --- editing -----------------------------------------------------------------------

  /** Minute of day of a keyframe on the shown date: Clock Keyframes from the draft,
   * Solar Keyframes from the latest evaluation. */
  private _minuteOf(groupId: string, kf: Keyframe): number | null {
    const base = this._baseMinute(groupId, kf);
    if (base !== null && this._dragDelta !== null && this._isSelected(groupId, kf.id)) return clampMinute(base + this._dragDelta);
    return base;
  }

  private _baseMinute = (groupId: string, kf: Keyframe): number | null => {
    if (kf.kind === "clock") return parseClock(kf.clock_time);
    const optimistic = this._optimistic[`${groupId}/${kf.id}`];
    if (optimistic !== undefined) return optimistic;
    const info = this._evals[groupId]?.keyframes.find((k) => k.keyframe_id === kf.id);
    return info ? parseClock(info.at) : null;
  };

  // --- selection ---------------------------------------------------------------------

  /** Every Light Group as currently edited, by id. */
  private get _groupMap(): Record<string, LightGroup> {
    return { ...this.config.groups, ...this._drafts };
  }

  private _refFor(groupId: string, kf: Keyframe): KeyframeRef | null {
    const group = this._drafts[groupId] ?? this.config.groups[groupId];
    const timeline = group ? activeTimeline(group, this._date) : undefined;
    return timeline ? { groupId, timelineId: timeline.id, keyframeId: kf.id } : null;
  }

  /** The selected keyframes that are on the shown date's Active Timelines. */
  private get _visibleSelection(): KeyframeRef[] {
    const groups = this._groupMap;
    return this._selection.filter((r) => {
      const group = groups[r.groupId];
      const timeline = group ? activeTimeline(group, this._date) : undefined;
      return timeline?.id === r.timelineId && timeline.keyframes.some((k) => k.id === r.keyframeId);
    });
  }

  private _isSelected(groupId: string, keyframeId: string): boolean {
    return this._selection.some((r) => r.groupId === groupId && r.keyframeId === keyframeId);
  }

  private _toggle(ref: KeyframeRef) {
    const key = refKey(ref);
    this._selection = this._selection.some((r) => refKey(r) === key)
      ? this._selection.filter((r) => refKey(r) !== key)
      : [...this._selection, ref];
  }

  private _selectMatching() {
    const groups = this._groupMap;
    const shown: Record<string, string | undefined> = {};
    for (const g of Object.values(groups)) shown[g.id] = activeTimeline(g, this._date)?.id;
    const before = this._visibleSelection;
    const next = selectMatching(groups, shown, before);
    this._selection = next;
    const added = next.length - before.length;
    toast(this, added ? `Added ${added} matching keyframe${added === 1 ? "" : "s"}` : "No matching keyframes in other Light Groups", "info");
  }

  // --- editing (drafts) -----------------------------------------------------------------

  /** Replace the drafts; groups equal to what is stored stop being drafts. */
  private _setDrafts(drafts: Record<string, LightGroup>) {
    const next = { ...drafts };
    const issues = { ...this._issues };
    for (const [id, g] of Object.entries(next)) {
      if (JSON.stringify(g) === JSON.stringify(this.config.groups[id])) delete next[id];
    }
    for (const id of Object.keys(issues)) if (!next[id]) delete issues[id];
    this._drafts = next;
    this._issues = issues;
    this._validateSoon();
  }

  /** Take the changed Light Groups of a bulk edit into the drafts. */
  private _commit(result: BulkResult) {
    const optimistic = { ...this._optimistic };
    for (const [key, minute] of Object.entries(result.minutes)) {
      const [groupId, keyframeId] = key.split("/");
      const timelines = Object.values(result.groups[groupId]?.timelines ?? {});
      const kf = timelines.flatMap((t) => t.keyframes).find((k) => k.id === keyframeId);
      if (kf?.kind === "solar") optimistic[key] = minute;
    }
    this._optimistic = optimistic;
    this._setDrafts({ ...this._drafts, ...result.groups });
  }

  /** Move keyframes by `delta` minutes: Clock Keyframes change their time, Solar Keyframes their offset. */
  private _shift(refs: KeyframeRef[], delta: number) {
    if (!delta || !refs.length) return;
    const result = applyBulk(
      {
        groups: this._groupMap,
        selection: refs,
        capabilities: (id) => this.lights.find((l) => l.entity_id === id)?.capabilities ?? NO_CAPABILITIES,
        minuteOf: this._baseMinute,
      },
      { keyframe: { shiftMinutes: delta }, light: {}, sceneChoices: {} },
    );
    // A drag is not an Apply; Undo would revert it too, so Undo is no longer offered.
    this._lastApply = null;
    this._commit(result);
  }

  private _onBulkApply(ev: CustomEvent<BulkApplyDetail>) {
    this._lastApply = { drafts: this._drafts, rows: ev.detail.rows };
    this._commit(ev.detail.result);
  }

  private _undo() {
    if (!this._lastApply) return;
    const { drafts } = this._lastApply;
    this._lastApply = null;
    this._optimistic = {};
    this._setDrafts(drafts);
  }

  private _minuteAt(lane: HTMLElement, clientX: number): number {
    const rect = lane.getBoundingClientRect();
    return clampMinute(((clientX - rect.left) / rect.width) * MINUTES_PER_DAY);
  }

  private _snap(minute: number, fine: boolean) {
    const step = fine ? 1 : 5;
    return clampMinute(Math.round(minute / step) * step);
  }

  private _onMarkerDown(ev: PointerEvent, groupId: string, kf: Keyframe) {
    if (ev.button !== 0) return;
    ev.stopPropagation();
    const ref = this._refFor(groupId, kf);
    const startMinute = this._baseMinute(groupId, kf);
    if (!ref) return;
    this._pointerFocus = true;
    const additive = ev.metaKey || ev.ctrlKey || ev.shiftKey;
    const wasSelected = this._isSelected(groupId, kf.id);
    if (additive) {
      this._toggle(ref);
      if (wasSelected) return;
    } else if (!wasSelected) {
      this._selection = [ref];
    }
    if (startMinute === null) return;
    const lane = (ev.currentTarget as HTMLElement).closest(".lane") as HTMLElement;
    (ev.currentTarget as HTMLElement).setPointerCapture(ev.pointerId);
    this._drag = {
      ref,
      pointerId: ev.pointerId,
      startX: ev.clientX,
      startMinute,
      moved: false,
      lane,
      collapse: !additive && wasSelected && this._selection.length > 1,
    };
  }

  private _dragDeltaAt(drag: Drag, ev: PointerEvent): number {
    return this._snap(this._minuteAt(drag.lane, ev.clientX), ev.shiftKey || ev.altKey) - drag.startMinute;
  }

  private _onMarkerMove(ev: PointerEvent) {
    const drag = this._drag;
    if (!drag || drag.pointerId !== ev.pointerId) return;
    if (!drag.moved && Math.abs(ev.clientX - drag.startX) < 4) return;
    drag.moved = true;
    this._dragDelta = this._dragDeltaAt(drag, ev);
  }

  private _onMarkerUp(ev: PointerEvent) {
    this._pointerFocus = false;
    const drag = this._drag;
    if (!drag || drag.pointerId !== ev.pointerId) return;
    this._drag = undefined;
    this._dragDelta = null;
    if (drag.moved) {
      if (ev.type !== "pointercancel") this._shift(this._visibleSelection, this._dragDeltaAt(drag, ev));
    } else if (drag.collapse) {
      this._selection = [drag.ref];
    }
  }

  private _onMarkerFocus(groupId: string, kf: Keyframe) {
    if (this._pointerFocus) {
      this._pointerFocus = false;
      return;
    }
    // Tabbing through keyframes follows focus, but never drops a multi-selection.
    const ref = this._refFor(groupId, kf);
    if (ref && this._selection.length <= 1 && !this._isSelected(groupId, kf.id)) this._selection = [ref];
  }

  private _onMarkerKey(ev: KeyboardEvent, groupId: string, kf: Keyframe) {
    const deltas: Record<string, number> = {
      ArrowLeft: ev.shiftKey ? -1 : -5,
      ArrowDown: ev.shiftKey ? -1 : -5,
      ArrowRight: ev.shiftKey ? 1 : 5,
      ArrowUp: ev.shiftKey ? 1 : 5,
      PageDown: -60,
      PageUp: 60,
    };
    const ref = this._refFor(groupId, kf);
    if (!ref) return;
    if (ev.key === "Escape" && this._selection.length) {
      ev.preventDefault();
      this._selection = [];
      return;
    }
    if (ev.key === "Enter" || ev.key === " ") {
      ev.preventDefault();
      if (ev.metaKey || ev.ctrlKey || ev.shiftKey) this._toggle(ref);
      else this._selection = [ref];
      return;
    }
    if (!(ev.key in deltas)) return;
    if (this._minuteOf(groupId, kf) === null) return;
    ev.preventDefault();
    if (!this._isSelected(groupId, kf.id)) this._selection = [ref];
    this._shift(this._visibleSelection, deltas[ev.key]);
  }

  private _discard() {
    this._drafts = {};
    this._issues = {};
    this._optimistic = {};
    this._dragDelta = null;
    this._lastApply = null;
  }

  private async _saveAll() {
    if (!this.hass || this._saving) return;
    const drafts = Object.values(this._drafts);
    if (drafts.some((g) => hasErrors(this._issues[g.id] ?? []))) return;
    this._saving = true;
    this._lastApply = null;
    const remaining = { ...this._drafts };
    let saved = 0;
    try {
      for (const group of drafts) {
        try {
          const res = await saveGroup(this.hass, group);
          if (res.saved) {
            delete remaining[group.id];
            saved++;
          } else {
            this._issues = { ...this._issues, [group.id]: res.issues ?? [] };
          }
        } catch (err) {
          toast(this, `Saving “${group.name}” failed: ${errorMessage(err)}`, "error");
        }
      }
    } finally {
      this._drafts = remaining;
      this._saving = false;
    }
    if (saved) {
      toast(this, `Saved ${saved} Light Group${saved === 1 ? "" : "s"}`, "info");
      fire(this, "config-saved");
    }
    if (Object.keys(remaining).length) toast(this, "Some Light Groups were not saved: fix their errors", "error");
  }

  // --- render ------------------------------------------------------------------------

  protected override render() {
    const groups = this._groups;
    const language = this.hass?.locale?.language ?? this.hass?.language;
    const date = this._date || this._today;
    const year = Number(date.slice(0, 4));
    const dirtyCount = Object.keys(this._drafts).length;
    const blocked = Object.keys(this._drafts).some((id) => hasErrors(this._issues[id] ?? []));
    const showNow = date === this._today;

    return html`
      <div class="stack">
        <div class="card controls">
          <div class="field date">
            <label class="label" for="date">Date: <strong>${formatDate(date, language)}</strong></label>
            <div class="row nowrap">
              <input
                id="date"
                type="range"
                min="1"
                max=${daysInYear(year)}
                .value=${String(dayOfYear(date))}
                aria-valuetext=${formatDate(date, language)}
                @input=${(e: Event) => (this._date = dateFromDayOfYear(year, Number((e.target as HTMLInputElement).value)))}
              />
              <button class="btn" ?disabled=${date === this._today} @click=${() => (this._date = this._today)}>Today</button>
            </div>
          </div>
          <div class="row actions">
            ${dirtyCount
              ? html`<span class="badge warn">${dirtyCount} Light Group${dirtyCount === 1 ? "" : "s"} changed</span>`
              : html`<span class="muted small"
                  >Drag keyframes to move them; arrow keys move the selection by 5 min. ⌘/Ctrl- or Shift-click selects several, across
                  Light Groups.</span
                >`}
            <span class="spacer"></span>
            <button class="btn" ?disabled=${!dirtyCount || this._saving} @click=${this._discard}>Discard</button>
            <button
              class="btn primary"
              ?disabled=${!dirtyCount || blocked || this._saving}
              title=${blocked ? "Fix the errors below to save" : "Save every changed Light Group"}
              @click=${this._saveAll}
            >
              ${this._saving ? "Saving…" : dirtyCount > 1 ? `Save all (${dirtyCount})` : "Save"}
            </button>
          </div>
        </div>

        <div class="card house">
          ${groups.length
            ? html`
                <div class="grid">
                  <div class="name-col ruler-spacer"></div>
                  <div class="ruler" aria-hidden="true">
                    ${Array.from({ length: 25 }, (_, h) => h).map(
                      (h) => html`<span class="tick ${h % 3 === 0 ? "major" : ""}" style="left:${pct(h * 60)}">
                        ${h % 3 === 0 && h < 24 ? html`<span class="tick-label">${String(h).padStart(2, "0")}</span>` : nothing}
                      </span>`,
                    )}
                  </div>
                  ${groups.map((g) => this._renderGroup(g, date, showNow))}
                </div>
              `
            : html`<div class="empty">No Light Groups yet. Create one from the Light Groups list.</div>`}
        </div>

        ${this._renderSelection(date)}
      </div>
    `;
  }

  private _renderGroup(group: LightGroup, date: string, showNow: boolean) {
    const timeline = activeTimeline(group, date);
    const status: GroupStatus | undefined = this.status[group.id];
    const evaluation = this._evals[group.id];
    const issues = this._issues[group.id] ?? [];
    const errorIds = new Set(issues.filter(isError).flatMap((i) => i.keyframe_ids ?? []));
    const dirty = !!this._drafts[group.id];
    const held = !!status && (status.manual_hold.group || status.manual_hold.lights.length > 0);

    return html`
      <div class="name-col">
        <button class="group-name" @click=${() => fire(this, "open-group", group.id)} title="Open “${group.name}”">
          <span class="ellipsis">${group.name}</span>${icon(mdiChevronRight, 16)}
        </button>
        <div class="row tight">
          ${dirty ? html`<span class="badge warn">Unsaved</span>` : nothing}
          ${status
            ? html`<span class="badge ${status.is_on ? "on" : ""}">${status.is_on ? "On" : "Off"}</span>
                ${status.paused ? html`<span class="badge">Paused</span>` : nothing}
                ${held ? html`<span class="badge warn">Manual Hold</span>` : nothing}
                ${status.previewing ? html`<span class="badge primary">Previewing</span>` : nothing}`
            : nothing}
        </div>
        <div class="muted small ellipsis">${timeline ? timeline.name : "No Timeline for this day"}</div>
      </div>
      <div class="row-track">
        <div class="lane" role="group" aria-label="${group.name} keyframes">
          ${Array.from({ length: 9 }, (_, i) => i * 3).map(
            (h) => html`<span class="grid-line" style="left:${pct(h * 60)}"></span>`,
          )}
          ${evaluation?.keyframes.map((info) => {
            const e = parseClock(info.span.earliest);
            const l = parseClock(info.span.latest);
            if (e === null || l === null || e === l) return nothing;
            const cls = `span ${errorIds.has(info.keyframe_id) ? "error" : ""}`;
            return e <= l
              ? html`<span class=${cls} style="left:${pct(e)};width:${pct(l - e)}"></span>`
              : html`<span class=${cls} style="left:${pct(e)};width:${pct(MINUTES_PER_DAY - e)}"></span>
                  <span class=${cls} style="left:0;width:${pct(l)}"></span>`;
          })}
          ${timeline?.keyframes.map((kf) => this._renderMarker(group, kf, errorIds))}
          ${showNow ? html`<span class="now" style="left:${pct(this._nowMinute)}"></span>` : nothing}
        </div>
        <div class="strips">
          ${group.lights.map((id) => this._renderStrip(group.id, id))}
          ${showNow ? html`<span class="now" style="left:${pct(this._nowMinute)}"></span>` : nothing}
        </div>
        ${this._evalFailed[group.id]
          ? html`<div class="muted small">Can’t show this day: fix the issues in this Light Group.</div>`
          : nothing}
        ${issues.filter(isError).map(
          (i) => html`<div class="issue error">${icon(mdiAlertCircle, 16)}<span>${i.message}</span></div>`,
        )}
      </div>
    `;
  }

  private _renderMarker(group: LightGroup, kf: Keyframe, errorIds: Set<string>) {
    const minute = this._minuteOf(group.id, kf);
    if (minute === null) return nothing;
    const selected = this._isSelected(group.id, kf.id);
    const scene = sceneName(group, kf.scene_id);
    const time = formatClock(minute);
    const dragging = selected && this._dragDelta !== null;
    const cls = ["marker", kf.kind, selected ? "selected" : "", errorIds.has(kf.id) ? "error" : "", dragging ? "dragging" : ""].join(" ");
    const anchor = kf.kind === "solar" ? keyframeAnchorLabel(kf) : "";
    return html`<div
      class=${cls}
      style="left:${pct(minute)}"
      tabindex="0"
      role="slider"
      aria-label="${group.name}: ${scene}${selected ? " (selected)" : ""}"
      aria-valuemin="0"
      aria-valuemax=${MINUTES_PER_DAY - 1}
      aria-valuenow=${minute}
      aria-valuetext="${time}, ${scene}${anchor ? `, ${anchor}` : ""}"
      title="${scene} — ${kf.kind === "solar" ? `${anchor} → ${time}` : time}"
      @pointerdown=${(e: PointerEvent) => this._onMarkerDown(e, group.id, kf)}
      @pointermove=${this._onMarkerMove}
      @pointerup=${this._onMarkerUp}
      @pointercancel=${this._onMarkerUp}
      @keydown=${(e: KeyboardEvent) => this._onMarkerKey(e, group.id, kf)}
      @focus=${() => this._onMarkerFocus(group.id, kf)}
    >
      <span class="stem"></span>
      <span class="head">
        ${kf.kind === "solar"
          ? html`<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="5" fill="currentColor"/><g stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></g></svg>`
          : html`<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M12 7v5.2l3.4 2" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>`}
      </span>
      <span class="mtime">${time}</span>
    </div>`;
  }

  private _renderStrip(groupId: string, entityId: string) {
    const name = this.lights.find((l) => l.entity_id === entityId)?.name ?? entityId;
    const samples = this._evals[groupId]?.samples ?? [];
    let background = "transparent";
    if (samples.length) {
      const step = samples.length > 1 ? samples[1].minute - samples[0].minute : MINUTES_PER_DAY;
      const stops = samples.map((s) => {
        const v = s.lights[entityId];
        return `${v ? cssRgb(v.display_rgb) : "transparent"} ${(((s.minute + step / 2) / MINUTES_PER_DAY) * 100).toFixed(3)}%`;
      });
      background = `linear-gradient(90deg, ${stops.join(", ")})`;
    }
    return html`<div class="strip" style="background:${background}" title=${name}></div>`;
  }

  private _renderSelection(date: string) {
    const visible = this._visibleSelection;
    if (visible.length > 1) {
      return html`<kl-bulk-edit-panel
        .hass=${this.hass}
        .groups=${this._groupMap}
        .selection=${visible}
        .lights=${this.lights}
        .minuteOf=${this._baseMinute}
        .report=${this._lastApply?.rows ?? null}
        @bulk-apply=${this._onBulkApply}
        @bulk-undo=${this._undo}
        @select-matching=${this._selectMatching}
        @clear-selection=${() => (this._selection = [])}
        @toggle-keyframe=${(ev: CustomEvent<KeyframeRef>) => this._toggle(ev.detail)}
      ></kl-bulk-edit-panel>`;
    }
    const sel = visible[0];
    const group = sel ? (this._drafts[sel.groupId] ?? this.config.groups[sel.groupId]) : undefined;
    const timeline = group ? activeTimeline(group, date) : undefined;
    const kf = timeline?.keyframes.find((k) => k.id === sel?.keyframeId);
    if (!sel || !group || !kf) return this._lastApply ? html`<div class="card selection">${this._renderUndoRow()}</div>` : nothing;
    const minute = this._minuteOf(group.id, kf);
    const saved = this.config.groups[group.id];
    const savedKf = saved ? activeTimeline(saved, date)?.keyframes.find((k) => k.id === kf.id) : undefined;
    const moved = !!savedKf && JSON.stringify(savedKf) !== JSON.stringify(kf);
    const t = kf.transition;
    return html`<div class="card selection">
      <div class="row">
        <span class="kind ${kf.kind}">${kf.kind === "clock" ? "Clock Keyframe" : "Solar Keyframe"}</span>
        <strong>${sceneName(group, kf.scene_id)}</strong>
        <span class="muted">in ${group.name} · ${timeline!.name}</span>
        <span class="spacer"></span>
        <button class="btn" @click=${this._selectMatching} title="Add keyframes in other Light Groups with the same Anchor">
          Select matching
        </button>
        <button class="btn" @click=${() => fire(this, "open-group", group.id)}>Open Light Group</button>
      </div>
      <div class="row muted small">
        <span>${minute === null ? "--:--" : formatClock(minute)} on ${formatDate(date)}</span>
        ${kf.kind === "solar"
          ? html`<span>· ${keyframeAnchorLabel(kf)}</span>
              <span>· Compression ${kf.sun?.compression ?? 100} %</span>`
          : nothing}
        <span>· ${t.kind === "fade" ? `Fade ${t.fade_minutes} min` : "Blend"}</span>
        ${kf.auto_on ? html`<span>· Auto On</span>` : nothing}
        ${moved && savedKf
          ? html`<span class="badge warn"
              >Moved from ${savedKf.kind === "clock"
                ? savedKf.clock_time
                : `offset${formatOffset(savedKf.sun?.offset_minutes ?? 0) || " 0 min"}`}</span
            >`
          : nothing}
      </div>
      ${kf.kind === "solar" ? this._renderSolarNote(group.id, kf, minute) : nothing}
      ${this._lastApply ? this._renderUndoRow() : nothing}
    </div>`;
  }

  private _renderUndoRow() {
    return html`<div class="row small">
      <span class="muted">The last bulk change can still be undone.</span>
      <button class="btn" @click=${this._undo}>Undo last change</button>
    </div>`;
  }

  private _renderSolarNote(groupId: string, kf: Keyframe, minute: number | null) {
    const info = this._evals[groupId]?.keyframes.find((k) => k.keyframe_id === kf.id);
    const clamp = kf.sun?.clamp;
    const atClamp =
      minute !== null &&
      !!clamp &&
      [clamp.earliest, clamp.latest].some((bound) => bound !== null && parseClock(bound) === minute);
    return html`<div class="muted small">
      Dragging a Solar Keyframe changes its offset from the Sun Event, so it keeps following the sun on other days.
      ${atClamp
        ? html`<strong>It is held by its Clamp Window (${clampText(clamp!.earliest, clamp!.latest)}) on this date</strong>;
            widen the Clamp Window in the Light Group to move it further.`
        : nothing}
      ${info?.pinned ? html`<strong>It is pinned next to a neighbouring keyframe on this date.</strong>` : nothing}
    </div>`;
  }

  static override styles = [
    sharedStyles,
    css`
      :host {
        display: block;
      }
      .controls {
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .label {
        display: block;
        font-size: 12px;
        color: var(--kl-text-2);
        margin-bottom: 4px;
      }
      .nowrap {
        flex-wrap: nowrap;
      }
      input[type="range"] {
        flex: 1 1 auto;
        min-width: 0;
        accent-color: var(--kl-primary);
      }
      .actions {
        justify-content: flex-end;
      }
      .tight {
        gap: 4px;
      }
      .ellipsis {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        min-width: 0;
      }
      .house {
        padding: 12px 16px 16px;
      }
      .grid {
        display: grid;
        grid-template-columns: minmax(120px, 180px) minmax(0, 1fr);
        column-gap: 12px;
        row-gap: 14px;
        align-items: start;
      }
      .name-col {
        display: flex;
        flex-direction: column;
        gap: 4px;
        min-width: 0;
        padding-top: 4px;
      }
      .group-name {
        display: inline-flex;
        align-items: center;
        gap: 2px;
        max-width: 100%;
        padding: 0;
        border: none;
        background: none;
        font-weight: 500;
        font-size: 15px;
        cursor: pointer;
        text-align: left;
        color: var(--kl-text);
      }
      .group-name:hover,
      .group-name:focus-visible {
        color: var(--kl-primary);
      }
      .ruler {
        position: relative;
        height: 18px;
        border-bottom: 1px solid var(--kl-divider);
      }
      .tick {
        position: absolute;
        bottom: 0;
        width: 1px;
        height: 4px;
        background: var(--kl-divider);
      }
      .tick.major {
        height: 8px;
      }
      .tick-label {
        position: absolute;
        bottom: 8px;
        left: 2px;
        font-size: 11px;
        color: var(--kl-text-2);
        font-variant-numeric: tabular-nums;
      }
      .row-track {
        display: flex;
        flex-direction: column;
        gap: 4px;
        min-width: 0;
      }
      .lane {
        position: relative;
        height: 46px;
        border-radius: 8px;
        background: color-mix(in srgb, var(--kl-surface) 45%, transparent);
        touch-action: pan-y;
      }
      .grid-line {
        position: absolute;
        top: 0;
        bottom: 0;
        width: 1px;
        background: var(--kl-divider);
        opacity: 0.6;
      }
      .span {
        position: absolute;
        top: 12px;
        height: 12px;
        border-radius: 6px;
        background: color-mix(in srgb, var(--kl-primary) 22%, transparent);
      }
      .span.error {
        background: color-mix(in srgb, var(--kl-error) 35%, transparent);
      }
      .marker {
        position: absolute;
        top: 0;
        bottom: 0;
        width: 28px;
        margin-left: -14px;
        display: flex;
        flex-direction: column;
        align-items: center;
        color: var(--kl-primary);
        cursor: ew-resize;
        touch-action: none;
        user-select: none;
        -webkit-user-select: none;
        outline: none;
        z-index: 1;
      }
      .marker.solar {
        color: var(--kl-warning);
      }
      .marker.error {
        color: var(--kl-error);
      }
      .marker.dragging {
        cursor: grabbing;
        z-index: 3;
      }
      .stem {
        position: absolute;
        top: 0;
        bottom: 0;
        left: 50%;
        width: 2px;
        margin-left: -1px;
        background: currentColor;
        opacity: 0.55;
      }
      .head {
        position: relative;
        margin-top: 6px;
        width: 22px;
        height: 22px;
        border-radius: 50%;
        background: var(--kl-card);
        border: 2px solid currentColor;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .head svg {
        width: 15px;
        height: 15px;
      }
      .marker.selected .head,
      .marker:focus-visible .head {
        background: currentColor;
      }
      .marker.selected .head svg,
      .marker:focus-visible .head svg {
        color: var(--kl-card);
      }
      .mtime {
        position: relative;
        margin-top: 1px;
        font-size: 10px;
        line-height: 1;
        padding: 1px 3px;
        border-radius: 4px;
        background: var(--kl-card);
        color: var(--kl-text-2);
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
      }
      .marker.selected .mtime,
      .marker.dragging .mtime {
        color: var(--kl-text);
        font-weight: 500;
      }
      .strips {
        position: relative;
        display: flex;
        flex-direction: column;
        gap: 2px;
      }
      .strip {
        height: 7px;
        border-radius: 3px;
        background: var(--kl-surface);
      }
      .now {
        position: absolute;
        top: 0;
        bottom: 0;
        width: 2px;
        margin-left: -1px;
        background: var(--kl-error);
        pointer-events: none;
        z-index: 2;
      }
      .selection {
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .kind {
        font-size: 12px;
        font-weight: 500;
        color: var(--kl-primary);
      }
      .kind.solar {
        color: var(--kl-warning);
      }
      :host([narrow]) .grid {
        grid-template-columns: minmax(0, 1fr);
        row-gap: 6px;
      }
      :host([narrow]) .name-col.ruler-spacer {
        display: none;
      }
      :host([narrow]) .name-col {
        flex-direction: row;
        flex-wrap: wrap;
        align-items: center;
        gap: 6px;
        padding-top: 10px;
      }
      :host([narrow]) .mtime {
        display: none;
      }
      :host([narrow]) .marker.selected .mtime,
      :host([narrow]) .marker.dragging .mtime {
        display: block;
      }
    `,
  ];
}

define("kl-house-view", KlHouseView);
