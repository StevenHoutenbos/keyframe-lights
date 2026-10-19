import { LitElement, css, html, nothing } from "lit";
import { property, state } from "lit/decorators.js";

import { sharedStyles } from "../styles";
import type { EvaluateResponse, Keyframe, LightGroup, LightInfo, Timeline, ValidationIssue } from "../types";
import { MINUTES_PER_DAY, cssRgb, define, fire, formatClock, isError, keyframeAnchorLabel, parseClock, sceneName } from "../util";

export interface MoveDetail {
  keyframeId: string;
  minute: number;
  final: boolean;
}

const pct = (minute: number) => `${(minute / MINUTES_PER_DAY) * 100}%`;
const clampMinute = (m: number) => Math.max(0, Math.min(MINUTES_PER_DAY - 1, m));

/**
 * The 24 h track: hour ruler, keyframe lane with Yearly Span bands, one colour
 * strip per light (from `evaluate`), playhead at the current time and an
 * inspection cursor. Zooming widens the inner track; it scrolls inside itself.
 */
export class KlTimelineTrack extends LitElement {
  @property({ attribute: false }) group!: LightGroup;
  @property({ attribute: false }) timeline!: Timeline;
  @property({ attribute: false }) evaluation: EvaluateResponse | null = null;
  @property({ attribute: false }) lights: LightInfo[] = [];
  @property({ attribute: false }) issues: ValidationIssue[] = [];
  @property({ attribute: false }) selectedKeyframeId: string | null = null;
  /** Current minute of day, or null to hide the playhead. */
  @property({ attribute: false }) nowMinute: number | null = null;
  @property({ attribute: false }) cursorMinute: number | null = null;
  /** Minute of a running Play day; replaces the "now" playhead while set. */
  @property({ attribute: false }) playMinute: number | null = null;
  @property({ type: Number }) zoom = 1;

  @state() private _width = 0;
  @state() private _dragging: string | null = null;

  private _resize = new ResizeObserver((entries) => {
    this._width = entries[0]?.contentRect.width ?? 0;
  });
  private _drag?: { id: string; startX: number; moved: boolean; pointerId: number };
  private _lastZoom = 1;

  override connectedCallback() {
    super.connectedCallback();
    void this.updateComplete.then(() => {
      const scroller = this.renderRoot.querySelector(".scroller");
      if (scroller) this._resize.observe(scroller);
    });
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this._resize.disconnect();
  }

  protected override updated() {
    if (this.playMinute !== null && this.zoom > 1) {
      // Keep a playing playhead in view.
      const scroller = this.renderRoot.querySelector(".scroller") as HTMLElement | null;
      if (scroller) {
        const x = (this.playMinute / MINUTES_PER_DAY) * scroller.scrollWidth;
        if (x < scroller.scrollLeft || x > scroller.scrollLeft + scroller.clientWidth) {
          scroller.scrollLeft = x - scroller.clientWidth * 0.1;
        }
      }
    }
    if (this.zoom !== this._lastZoom) {
      // Keep the playhead (or the middle) in view when zooming.
      const scroller = this.renderRoot.querySelector(".scroller") as HTMLElement | null;
      if (scroller) {
        const focus = this.cursorMinute ?? this.nowMinute ?? 720;
        const width = scroller.scrollWidth;
        scroller.scrollLeft = (focus / MINUTES_PER_DAY) * width - scroller.clientWidth / 2;
      }
      this._lastZoom = this.zoom;
    }
  }

  /** Minute of day for a keyframe on the evaluated date (Clock Keyframes from the draft). */
  minuteOf(kf: Keyframe): number | null {
    if (kf.kind === "clock") return parseClock(kf.clock_time);
    const info = this.evaluation?.keyframes.find((k) => k.keyframe_id === kf.id);
    return info ? parseClock(info.at) : null;
  }

  private _minuteAt(clientX: number): number {
    const track = this.renderRoot.querySelector(".track") as HTMLElement;
    const rect = track.getBoundingClientRect();
    return clampMinute(((clientX - rect.left) / rect.width) * MINUTES_PER_DAY);
  }

  private _snap(minute: number, fine: boolean) {
    const step = fine ? 1 : 5;
    return clampMinute(Math.round(minute / step) * step);
  }

  // --- interaction ---------------------------------------------------------------

  private _onMarkerDown(ev: PointerEvent, kf: Keyframe) {
    if (ev.button !== 0) return;
    ev.stopPropagation();
    fire(this, "select-keyframe", kf.id);
    if (kf.kind !== "clock") return;
    (ev.currentTarget as HTMLElement).setPointerCapture(ev.pointerId);
    this._drag = { id: kf.id, startX: ev.clientX, moved: false, pointerId: ev.pointerId };
  }

  private _onMarkerMove(ev: PointerEvent) {
    const drag = this._drag;
    if (!drag || drag.pointerId !== ev.pointerId) return;
    if (!drag.moved && Math.abs(ev.clientX - drag.startX) < 4) return;
    drag.moved = true;
    this._dragging = drag.id;
    const minute = this._snap(this._minuteAt(ev.clientX), ev.shiftKey || ev.altKey);
    fire<MoveDetail>(this, "move-keyframe", { keyframeId: drag.id, minute, final: false });
  }

  private _onMarkerUp(ev: PointerEvent) {
    const drag = this._drag;
    if (!drag || drag.pointerId !== ev.pointerId) return;
    this._drag = undefined;
    this._dragging = null;
    if (drag.moved) {
      const minute = this._snap(this._minuteAt(ev.clientX), ev.shiftKey || ev.altKey);
      fire<MoveDetail>(this, "move-keyframe", { keyframeId: drag.id, minute, final: true });
    }
  }

  private _onMarkerKey(ev: KeyboardEvent, kf: Keyframe) {
    if (ev.key === "Enter" || ev.key === " ") {
      ev.preventDefault();
      fire(this, "select-keyframe", kf.id);
      return;
    }
    if (kf.kind !== "clock") return;
    const current = parseClock(kf.clock_time) ?? 0;
    const deltas: Record<string, number> = {
      ArrowLeft: ev.shiftKey ? -1 : -5,
      ArrowDown: ev.shiftKey ? -1 : -5,
      ArrowRight: ev.shiftKey ? 1 : 5,
      ArrowUp: ev.shiftKey ? 1 : 5,
      PageDown: -60,
      PageUp: 60,
    };
    let minute: number | null = null;
    if (ev.key in deltas) minute = clampMinute(current + deltas[ev.key]);
    else if (ev.key === "Home") minute = 0;
    else if (ev.key === "End") minute = MINUTES_PER_DAY - 1;
    if (minute === null) return;
    ev.preventDefault();
    fire(this, "select-keyframe", kf.id);
    fire<MoveDetail>(this, "move-keyframe", { keyframeId: kf.id, minute, final: true });
  }

  /** Double-clicking a keyframe opens its Scene in the Scenes tab. */
  private _onMarkerDblClick(ev: MouseEvent, kf: Keyframe) {
    ev.stopPropagation();
    fire(this, "open-keyframe-scene", kf.id);
  }

  private _onTrackClick(ev: MouseEvent) {
    if ((ev.target as HTMLElement).closest(".marker")) return;
    fire(this, "cursor", Math.round(this._minuteAt(ev.clientX)));
  }

  private _onLaneDblClick(ev: MouseEvent) {
    if ((ev.target as HTMLElement).closest(".marker")) return;
    fire(this, "add-keyframe-at", this._snap(this._minuteAt(ev.clientX), false));
  }

  // --- render --------------------------------------------------------------------------

  protected override render() {
    const pxPerHour = (this._width * this.zoom) / 24 || 40;
    const labelStep = [1, 2, 3, 4, 6].find((s) => s * pxPerHour >= 40) ?? 6;
    const hours = Array.from({ length: 25 }, (_, h) => h);
    const issueIds = new Set(this.issues.flatMap((i) => (isError(i) ? i.keyframe_ids : [])));
    const warnIds = new Set(this.issues.flatMap((i) => (!isError(i) ? i.keyframe_ids : [])));
    const members = this.group.lights;

    return html`
      <div class="scroller" tabindex="-1">
        <div class="track" style="width:${this.zoom * 100}%" @click=${this._onTrackClick}>
          <div class="ruler" aria-hidden="true">
            ${hours.map(
              (h) => html`<span class="tick ${h % labelStep === 0 ? "major" : ""}" style="left:${pct(h * 60)}">
                ${h % labelStep === 0 && h < 24 ? html`<span class="tick-label">${String(h).padStart(2, "0")}</span>` : nothing}
              </span>`,
            )}
          </div>

          <div class="lane" @dblclick=${this._onLaneDblClick}>
            ${this._renderSpans(issueIds)}
            ${hours.map((h) => html`<span class="grid ${h % labelStep === 0 ? "major" : ""}" style="left:${pct(h * 60)}"></span>`)}
            ${this.timeline.keyframes.map((kf, idx) => this._renderMarker(kf, idx, issueIds, warnIds))}
          </div>

          <div class="strips">
            ${members.length
              ? members.map((id) => this._renderStrip(id))
              : html`<div class="strip-empty muted small">Add lights to see their colour through the day.</div>`}
          </div>

          ${(this.playMinute ?? this.nowMinute) !== null
            ? html`<div class="playhead ${this.playMinute !== null ? "playing" : ""}" style="left:${pct((this.playMinute ?? this.nowMinute)!)}" aria-hidden="true">
                <span class="playhead-knob">${formatClock((this.playMinute ?? this.nowMinute)!)}</span>
              </div>`
            : nothing}
          ${this.cursorMinute !== null
            ? html`<div class="cursor" style="left:${pct(this.cursorMinute)}" aria-hidden="true"></div>`
            : nothing}
        </div>
      </div>
    `;
  }

  private _renderSpans(errorIds: Set<string>) {
    if (!this.evaluation) return nothing;
    return this.evaluation.keyframes.map((info) => {
      const e = parseClock(info.span.earliest);
      const l = parseClock(info.span.latest);
      if (e === null || l === null || e === l) return nothing;
      const cls = `span ${errorIds.has(info.keyframe_id) ? "error" : ""} ${info.keyframe_id === this.selectedKeyframeId ? "selected" : ""}`;
      const title = `Yearly Span ${info.span.earliest}–${info.span.latest}`;
      if (l > e) {
        return html`<span class=${cls} title=${title} style="left:${pct(e)};width:${pct(l - e)}"></span>`;
      }
      return html`<span class=${cls} title=${title} style="left:${pct(e)};width:${pct(MINUTES_PER_DAY - e)}"></span>
        <span class=${cls} title=${title} style="left:0;width:${pct(l)}"></span>`;
    });
  }

  private _renderMarker(kf: Keyframe, idx: number, errorIds: Set<string>, warnIds: Set<string>) {
    const minute = this.minuteOf(kf);
    if (minute === null) return nothing;
    const info = this.evaluation?.keyframes.find((k) => k.keyframe_id === kf.id);
    const selected = kf.id === this.selectedKeyframeId;
    const scene = sceneName(this.group, kf.scene_id);
    const anchor = keyframeAnchorLabel(kf);
    const timeText = formatClock(minute);
    const label = `${kf.kind === "clock" ? "Clock Keyframe" : "Solar Keyframe"} ${idx + 1}: ${scene} at ${timeText}${
      kf.kind === "solar" ? ` (${anchor})` : ""
    }${info?.pinned ? ", pinned" : ""}`;
    const cls = [
      "marker",
      kf.kind,
      selected ? "selected" : "",
      errorIds.has(kf.id) ? "error" : warnIds.has(kf.id) ? "warning" : "",
      info?.pinned ? "pinned" : "",
      this._dragging === kf.id ? "dragging" : "",
    ].join(" ");
    return html`<div
      class=${cls}
      style="left:${pct(minute)}"
      tabindex="0"
      role=${kf.kind === "clock" ? "slider" : "button"}
      aria-label=${label}
      aria-pressed=${kf.kind === "clock" ? nothing : selected}
      aria-valuemin=${kf.kind === "clock" ? 0 : nothing}
      aria-valuemax=${kf.kind === "clock" ? MINUTES_PER_DAY - 1 : nothing}
      aria-valuenow=${kf.kind === "clock" ? minute : nothing}
      aria-valuetext=${kf.kind === "clock" ? `${timeText}, ${scene}` : nothing}
      title=${`${scene} — ${kf.kind === "clock" ? timeText : `${anchor} → ${timeText}`}${info?.pinned ? " (pinned)" : ""} · double-click to edit the Scene`}
      @pointerdown=${(e: PointerEvent) => this._onMarkerDown(e, kf)}
      @pointermove=${this._onMarkerMove}
      @pointerup=${this._onMarkerUp}
      @pointercancel=${this._onMarkerUp}
      @keydown=${(e: KeyboardEvent) => this._onMarkerKey(e, kf)}
      @dblclick=${(e: MouseEvent) => this._onMarkerDblClick(e, kf)}
      @focus=${() => !selected && fire(this, "select-keyframe", kf.id)}
    >
      <span class="stem"></span>
      <span class="head">
        ${kf.kind === "solar"
          ? html`<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="5" fill="currentColor"/><g stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></g></svg>`
          : html`<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M12 7v5.2l3.4 2" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>`}
      </span>
      <span class="mlabel">${scene}<br /><span class="mtime">${timeText}</span></span>
    </div>`;
  }

  private _renderStrip(entityId: string) {
    const name = this.lights.find((l) => l.entity_id === entityId)?.name ?? entityId;
    const samples = this.evaluation?.samples ?? [];
    let background = "transparent";
    if (samples.length) {
      const step = samples.length > 1 ? samples[1].minute - samples[0].minute : MINUTES_PER_DAY;
      const stops = samples.map((s) => {
        const v = s.lights[entityId];
        const color = v ? cssRgb(v.display_rgb) : "transparent";
        return `${color} ${(((s.minute + step / 2) / MINUTES_PER_DAY) * 100).toFixed(3)}%`;
      });
      background = `linear-gradient(90deg, ${stops.join(", ")})`;
    }
    return html`<div class="strip" style="background:${background}" title=${name}>
      <span class="strip-label">${name}</span>
    </div>`;
  }

  static override styles = [
    sharedStyles,
    css`
      :host {
        display: block;
        min-width: 0;
      }
      .scroller {
        overflow-x: auto;
        overflow-y: hidden;
        width: 100%;
        border: 1px solid var(--kl-divider);
        border-radius: 8px;
        background: var(--kl-card);
        overscroll-behavior-x: contain;
      }
      .track {
        position: relative;
        min-width: 100%;
        user-select: none;
        -webkit-user-select: none;
        padding-bottom: 6px;
      }
      .ruler {
        position: relative;
        height: 24px;
        border-bottom: 1px solid var(--kl-divider);
        cursor: crosshair;
      }
      .tick {
        position: absolute;
        bottom: 0;
        width: 1px;
        height: 5px;
        background: var(--kl-divider);
      }
      .tick.major {
        height: 8px;
        background: var(--kl-text-2);
      }
      .tick-label {
        position: absolute;
        bottom: 9px;
        left: 3px;
        font-size: 11px;
        color: var(--kl-text-2);
        font-variant-numeric: tabular-nums;
      }
      .lane {
        position: relative;
        height: 86px;
        border-bottom: 1px solid var(--kl-divider);
      }
      .grid {
        position: absolute;
        top: 0;
        bottom: 0;
        width: 1px;
        background: color-mix(in srgb, var(--kl-divider) 50%, transparent);
        pointer-events: none;
      }
      .grid.major {
        background: var(--kl-divider);
      }
      .span {
        position: absolute;
        top: 30px;
        height: 14px;
        border-radius: 7px;
        background: color-mix(in srgb, var(--kl-primary) 18%, transparent);
        border: 1px solid color-mix(in srgb, var(--kl-primary) 35%, transparent);
      }
      .span.selected {
        background: color-mix(in srgb, var(--kl-primary) 32%, transparent);
        border-color: var(--kl-primary);
      }
      .span.error {
        background: color-mix(in srgb, var(--kl-error) 22%, transparent);
        border-color: var(--kl-error);
      }
      .marker {
        position: absolute;
        top: 0;
        bottom: 0;
        width: 32px;
        margin-left: -16px;
        display: flex;
        flex-direction: column;
        align-items: center;
        cursor: pointer;
        z-index: 2;
        touch-action: none;
        color: var(--kl-primary);
        outline: none;
      }
      .marker.clock {
        cursor: ew-resize;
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
        margin-top: 24px;
        width: 26px;
        height: 26px;
        border-radius: 50%;
        background: var(--kl-card);
        border: 2px solid currentColor;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.25);
      }
      .head svg {
        width: 18px;
        height: 18px;
      }
      .marker.solar {
        color: var(--kl-warning);
      }
      .marker.selected .head {
        background: currentColor;
        color: inherit;
      }
      .marker.selected .head svg {
        color: var(--kl-card);
      }
      .marker.selected .stem {
        opacity: 1;
      }
      .marker:focus-visible .head {
        outline: 2px solid var(--kl-text);
        outline-offset: 2px;
      }
      .marker.error {
        color: var(--kl-error);
      }
      .marker.pinned .head {
        border-style: dashed;
      }
      .mlabel {
        position: relative;
        margin-top: 2px;
        font-size: 10px;
        line-height: 1.15;
        text-align: center;
        color: var(--kl-text);
        white-space: nowrap;
        max-width: 72px;
        overflow: hidden;
        text-overflow: ellipsis;
        background: color-mix(in srgb, var(--kl-card) 80%, transparent);
        border-radius: 3px;
        padding: 0 2px;
        pointer-events: none;
      }
      .mtime {
        color: var(--kl-text-2);
        font-variant-numeric: tabular-nums;
      }
      .strips {
        display: flex;
        flex-direction: column;
        gap: 3px;
        padding-top: 6px;
        cursor: crosshair;
      }
      .strip {
        position: relative;
        height: 22px;
        border-top: 1px solid var(--kl-divider);
        border-bottom: 1px solid var(--kl-divider);
      }
      .strip-label {
        position: sticky;
        left: 4px;
        display: inline-block;
        margin: 2px 4px;
        font-size: 11px;
        line-height: 16px;
        padding: 0 6px;
        border-radius: 8px;
        background: color-mix(in srgb, var(--kl-card) 82%, transparent);
        color: var(--kl-text);
        max-width: 160px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        pointer-events: none;
      }
      .strip-empty {
        padding: 8px;
      }
      .playhead {
        position: absolute;
        top: 0;
        bottom: 0;
        width: 2px;
        margin-left: -1px;
        background: var(--kl-error);
        pointer-events: none;
        z-index: 4;
      }
      .playhead-knob {
        position: absolute;
        top: 2px;
        left: 50%;
        transform: translateX(-50%);
        font-size: 10px;
        line-height: 14px;
        padding: 0 4px;
        border-radius: 7px;
        background: var(--kl-error);
        color: #fff;
        font-variant-numeric: tabular-nums;
      }
      .playhead.playing,
      .playhead.playing .playhead-knob {
        background: var(--kl-primary);
      }
      .cursor {
        position: absolute;
        top: 24px;
        bottom: 0;
        width: 0;
        border-left: 2px dashed var(--kl-text);
        margin-left: -1px;
        pointer-events: none;
        z-index: 3;
        opacity: 0.7;
      }
    `,
  ];
}

define("kl-timeline-track", KlTimelineTrack);
