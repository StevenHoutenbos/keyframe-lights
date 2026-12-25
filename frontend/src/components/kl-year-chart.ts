/**
 * a Solar Keyframe through the year: months across, time of day up. Replaces the sentence
 * "12:40 on Thu, Dec 24; between 12:24 and 13:47 through the year". Drag across to see another day.
 */
import { css, html, nothing, svg } from "lit";
import { state } from "lit/decorators.js";
import { sharedStyles } from "../styles";
import { define, dateFromDayOfYear, dayOfYear, formatClock, formatDate } from "../util";
import { drag } from "./controls";
import { store } from "../store";
import { StoreElement } from "../store-element";

const H = 132;
const [L, R, T, B] = [8, 52, 22, 22];

export class KlYearChart extends StoreElement {
  @state() private _w = 420;
  private _ro = new ResizeObserver(([e]) => (this._w = Math.max(200, e.contentRect.width)));
  static override styles = [
    sharedStyles,
    css`
      :host { display: block; min-width: 0; }
      svg { display: block; width: 100%; touch-action: pan-y; cursor: ew-resize; user-select: none; border-radius: 8px; }
      svg:focus-visible { outline: 2px solid var(--kl-primary); }
      text { font-size: 12px; fill: var(--kl-text-2); font-variant-numeric: tabular-nums; }
      .grid { stroke: var(--kl-divider); }
      .line { fill: none; stroke: var(--kl-warning); stroke-width: 2.5; stroke-linejoin: round; }
      .area { fill: var(--kl-warning); opacity: 0.12; }
      .near { fill: none; stroke: var(--kl-text-2); stroke-width: 1.5; stroke-dasharray: 4 4; }
      .cross { fill: var(--kl-error); opacity: 0.25; }
      .day { stroke: var(--kl-text); }
      .dot { fill: var(--kl-warning); stroke: var(--kl-card); stroke-width: 2; }
      .val { fill: var(--kl-text); font-weight: 500; }
    `,
  ];
  override firstUpdated() {
    this._ro.observe(this);
  }
  override disconnectedCallback() {
    super.disconnectedCallback();
    this._ro.disconnect();
  }
  protected override render() {
    const kf = store.kf;
    if (!kf.sun) return nothing;
    const kfs = store.timeline.keyframes;
    const i = kfs.indexOf(kf);
    const ys = store.yearOf(kf);
    const [min, max] = [Math.min(...ys), Math.max(...ys)];
    const pad = Math.max(20, (max - min) * 0.15);
    const [lo, hi] = [min - pad, max + pad];
    const x = (d: number) => L + ((d - 1) / 364) * (this._w - L - R);
    const y = (m: number) => T + (1 - (m - lo) / (hi - lo)) * (H - T - B);
    const day = (j: number) => Math.min(365, 1 + j * 3);
    const path = (v: number[]) => v.map((m, j) => `${j ? "L" : "M"}${x(day(j)).toFixed(1)},${y(m).toFixed(1)}`).join("");
    const near = [kfs[i - 1], kfs[i + 1]].filter(Boolean).map((k) => ({ k, v: store.yearOf(k), before: kfs.indexOf(k) < i }));
    const crossed = near.flatMap(({ v, before }) => v.map((m, j) => (before ? m >= ys[j] : m <= ys[j]) ? j : -1).filter((j) => j >= 0));
    const n = Math.min(365, dayOfYear(store.date));
    const now = store.at(kf);
    const year = Number(store.date.slice(0, 4));
    const go = (d: number) => {
      const first = ((dayOfYear(store.date) - 1) % 7) + 1;
      store.setDate(dateFromDayOfYear(year, Math.max(first, Math.min(365, first + Math.round((d - first) / 7) * 7))));
    };
    const at = (e: PointerEvent) => {
      const r = this.renderRoot.querySelector("svg")!.getBoundingClientRect();
      go(1 + ((e.clientX - r.left - L) / (this._w - L - R)) * 364);
    };
    const same = max - min < 3;
    const label = `${formatDate(store.date).replace(/^\w+, /, "")}, ${formatClock(now)}`;
    return html`<svg height=${H} viewBox="0 0 ${this._w} ${H}" tabindex="0" role="slider" aria-label="Time through the year. Left and right show another week" aria-valuemin="1" aria-valuemax="365" aria-valuenow=${n}
        aria-valuetext="${label}. Earliest ${formatClock(min)}, latest ${formatClock(max)}"
        @keydown=${(e: KeyboardEvent) => { const d = e.key === "ArrowLeft" ? -7 : e.key === "ArrowRight" ? 7 : 0; if (d) (e.preventDefault(), go(dayOfYear(store.date) + d)); }}
        @mousedown=${(e: Event) => e.preventDefault()}
        @pointerdown=${(e: PointerEvent) => { at(e); drag(e, at); }}>
      ${["Jan", "Apr", "Jul", "Oct"].map((m, q) => svg`<line class="grid" x1=${x(1 + q * 91.25)} x2=${x(1 + q * 91.25)} y1=${T} y2=${H - B} /><text x=${x(1 + q * 91.25) + 4} y=${H - 6}>${m}</text>`)}
      <defs><clipPath id="c"><rect x=${L} y=${T - 4} width=${this._w - L - R} height=${H - T - B + 8} /></clipPath></defs>
      <g clip-path="url(#c)">
        <path class="cross" d=${[...new Set(crossed)].map((j) => `M${x(day(j)).toFixed(2)},${T}H${x(day(j) + 3).toFixed(2)}V${H - B}H${x(day(j)).toFixed(2)}Z`).join("")} shape-rendering="crispEdges" />
        ${near.map(({ v }) => svg`<path class="near" d=${path(v)} />`)}
        <path class="area" d="${path(ys)}V${H - B}H${L}Z" />
        <path class="line" d=${path(ys)} />
      </g>
      ${same
        ? svg`<text x=${this._w - R + 8} y=${y(min) + 4}>${formatClock(min)}</text>`
        : svg`<text x=${this._w - R + 8} y=${y(max) + 4}>${formatClock(max)}</text><text x=${this._w - R + 8} y=${y(min) + 4}>${formatClock(min)}</text>`}
      <line class="day" x1=${x(n)} x2=${x(n)} y1=${T - 4} y2=${H - B} />
      <circle class="dot" cx=${x(n)} cy=${y(now)} r="6" />
      <text class="val" y="13" x=${Math.max(48, Math.min(this._w - 48, x(n)))} text-anchor="middle">${label}</text>
    </svg>`;
  }
}
define("kl-year-chart", KlYearChart);
