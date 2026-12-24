/**
 * the editor of one Light Group, laid out like a video editor. Each light is one row: its name and value in the
 * selected keyframe on the left, its whole day on the right, height = brightness. On a phone the day stays in
 * view on top while you edit the lights.
 */
import { css, html, nothing, svg } from "lit";
import { state } from "lit/decorators.js";
import { icon, mdiAlert, mdiChevronDown, mdiDelete, mdiLightbulb } from "../icons";
import { sharedStyles } from "../styles";
import type { EasingPreset } from "../types";
import { define, isError, EASING_LABELS, cssRgb, formatClock, parseClock } from "../util";
import { kelvinToRgb } from "../color";
import { drag, sunIcon, sharedNote, spread, sunLabel, transitionField } from "./controls";
import "./kl-year-chart";
import { ALL, keyOf, level, lightName, store } from "../store";
import { StoreElement } from "../store-element";

const ROW = 44;

export class KlRoomEditor extends StoreElement {
  @state() private _w = 700;
  @state() private _open = "";
  @state() private _ghost: number | null = null;
  private _ro = new ResizeObserver(([e]) => (this._w = Math.max(200, e.contentRect.width)));
  private _seen?: Element;

  static override styles = [
    sharedStyles,
    css`
      :host { display: block; }
      .grid { display: grid; grid-template-columns: minmax(280px, 360px) minmax(0, 1fr); gap: 6px 12px; align-items: center; }
      .title { align-self: start; min-width: 0; }
      .head { display: flex; align-items: center; margin-left: -8px; }
      .head input { font-size: 22px; font-weight: 500; background: transparent; padding: 0 8px; width: auto; min-width: 60px; max-width: 100%; field-sizing: content; text-overflow: ellipsis; }
      .swap { position: relative; flex: none; width: 32px; height: 40px; display: grid; place-items: center; color: var(--kl-text-2); border-radius: var(--r); overflow: hidden; }
      .swap:hover { background: var(--fill); }
      .swap select { position: absolute; inset: 0; padding: 0; opacity: 0; }
      .swap:focus-within { outline: 2px solid var(--kl-primary); }
      .sub { display: flex; gap: 6px; align-items: center; min-height: 20px; }
      .lane { position: relative; height: 72px; user-select: none; cursor: copy; }
      .pill { position: absolute; top: 0; height: 44px; transform: translateX(-50%); display: flex; flex-direction: column; justify-content: center; align-items: center; padding: 0 4px; border: 0; border-radius: var(--r); background: linear-gradient(var(--fill), var(--fill)), var(--kl-card); cursor: grab; touch-action: none; line-height: 1.3; }
      .pill:hover { background: linear-gradient(var(--fill-2), var(--fill-2)), var(--kl-card); }
      .pill b { font-weight: 500; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .pill span { font-size: 12px; color: var(--kl-text-2); display: flex; gap: 3px; align-items: center; font-variant-numeric: tabular-nums; }
      .pill.warn { box-shadow: inset 0 0 0 2px var(--kl-warning); }
      .pill[aria-pressed="true"] { background: var(--accent); color: #fff; z-index: 1; }
      .pill[aria-pressed="true"] span { color: inherit; }
      .ghost { position: absolute; top: 48px; transform: translateX(-50%); font-size: 12px; color: var(--kl-primary); font-weight: 500; pointer-events: none; background: var(--kl-card); border: 1px dashed var(--kl-primary); border-radius: 8px; padding: 1px 8px; z-index: 2; white-space: nowrap; }
      .lead { position: absolute; left: 0; top: 44px; width: 100%; height: 28px; overflow: visible; pointer-events: none; }
      .lead path { fill: none; stroke: var(--kl-text-2); opacity: 0.4; }
      .lead path.sel { stroke: var(--kl-primary); stroke-width: 2; opacity: 1; }
      .ruler { position: relative; height: ${ROW}px; font-size: 12px; color: var(--kl-text-2); font-variant-numeric: tabular-nums; }
      .ruler span { position: absolute; bottom: 4px; transform: translateX(-50%); }
      .ruler span:first-of-type { transform: none; }
      .ruler span:last-of-type { transform: translateX(-100%); }
      .ruler .now { position: absolute; top: 2px; transform: translateX(-50%); background: var(--kl-error); color: #fff; font-weight: 500; border-radius: 8px; padding: 0 6px; z-index: 2; }
      .ruler .year { position: absolute; top: 9px; height: 6px; border-radius: 3px; background: color-mix(in srgb, var(--kl-primary) 40%, transparent); }
      .ruler i { position: absolute; top: 0; bottom: -6px; width: 1px; background: var(--kl-text-2); opacity: 0.4; }
      .ruler i.sel { width: 2px; background: var(--kl-primary); opacity: 1; }
      svg.strip { display: block; width: 100%; height: ${ROW}px; overflow: visible; cursor: pointer; user-select: none; }
      .strip .bg { fill: var(--night); }
      .strip .kf { stroke: #fff; opacity: 0.2; }
      .strip .kf.sel { stroke: var(--kl-primary); stroke-width: 2; opacity: 1; }
      .strip .nowline { stroke: var(--kl-error); stroke-width: 2; }
      .pt { cursor: ns-resize; touch-action: none; }
      .pt .hit { fill: transparent; }
      .pt .dot { fill: #fff; opacity: 0.75; transition: r 0.1s; }
      .pt.sel .dot { opacity: 1; stroke: var(--accent); stroke-width: 3; }
      .pt:hover .dot { opacity: 1; r: 6px; }
      .tray { grid-column: 1 / -1; background: var(--fill); border-radius: var(--r); padding: 12px 16px; }
      .when { border-top: 1px solid var(--kl-divider); margin-top: 20px; padding-top: 20px; display: flex; flex-direction: column; gap: 16px; }
      .fields { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(300px, 100%), 1fr)); gap: 16px 24px; align-items: end; }
      .through { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(300px, 100%), 1fr)); gap: 16px 24px; align-items: center; }
      .ends { display: flex; justify-content: space-between; }
            summary { cursor: pointer; font-weight: 500; min-height: 32px; display: flex; align-items: center; gap: 6px; list-style: none; }
      summary::-webkit-details-marker { display: none; }
      summary .icon { color: var(--kl-text-2); transition: transform 0.15s; }
      details[open] summary .icon { transform: rotate(180deg); }
      .more { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(240px, 100%), 1fr)); gap: 16px 24px; align-items: start; padding-top: 8px; }

      .narrow { padding: 12px; }
      .narrow .when { margin-top: 16px; padding-top: 16px; }
      .narrow .sticky { position: sticky; top: calc(var(--header-height, 56px) + env(safe-area-inset-top)); z-index: 3; background: var(--kl-card); margin: -12px -12px 0; padding: 12px 12px 6px; border-bottom: 1px solid var(--kl-divider); border-radius: var(--kl-radius) var(--kl-radius) 0 0; }
      .narrow .ruler { height: 28px; }
      .narrow .ruler .year { top: 3px; height: 5px; }
      .mini { display: flex; flex-direction: column; gap: 2px; }
      .rows { display: flex; flex-direction: column; gap: 6px; margin-top: 12px; }
      .rows .title { align-self: stretch; margin-bottom: 4px; }
      .fields .field { min-width: 0; }
    `,
  ];
  protected override updated() {
    const el = this.renderRoot.querySelector(".lane")!;
    if (el === this._seen) return;
    this._ro.disconnect();
    this._ro.observe(el);
    this._seen = el;
  }
  override disconnectedCallback() {
    super.disconnectedCallback();
    this._ro.disconnect();
    this._seen = undefined;
  }

  private _x = (m: number) => (m / 1440) * this._w;
  private _min(e: MouseEvent) {
    const r = this.renderRoot.querySelector(".lane")!.getBoundingClientRect();
    return Math.round((((e.clientX - r.left) / r.width) * 1440) / 5) * 5;
  }
  private _selectNear(e: MouseEvent) {
    const m = this._min(e);
    const near = store.timeline.keyframes.reduce((a, b) => (Math.abs(store.at(b) - m) < Math.abs(store.at(a) - m) ? b : a));
    store.set({ kfId: near.id });
  }
  // --- the day ---

  private _lane() {
    const kfs = store.timeline.keyframes;
    const n = store.narrow;
    const pw = Math.min(n ? 62 : 104, this._w / kfs.length);
    const xs = kfs.map((k) => this._x(store.at(k)));
    const lx = spread(xs, pw, this._w);
    const bad = new Set(store.overlaps.flatMap((i) => i.keyframe_ids));
    return html`<div class="lane" title=${n ? "" : "Click an empty spot to add a keyframe"}
      @pointermove=${(e: PointerEvent) => (this._ghost = e.pointerType === "mouse" && (e.target as Element).classList.contains("lane") && !e.buttons ? this._min(e) : null)}
      @pointerleave=${() => (this._ghost = null)}
      @click=${(e: MouseEvent) => {
        if (n || !(e.target as Element).classList.contains("lane")) return;
        store.add(this._min(e));
        this._ghost = null;
      }}>
      <svg class="lead" aria-hidden="true">${kfs.map((k, i) => svg`<path class=${k.id === store.kf.id ? "sel" : ""} d="M${lx[i]},0 L${lx[i]},6 L${xs[i]},22 L${xs[i]},34" />`)}</svg>
      ${kfs.map((k, i) => {
        const name = store.group.scenes[k.scene_id].name;
        return html`<button class="pill ${bad.has(k.id) ? "warn" : ""}" style="left:${lx[i]}px;width:${pw - 4}px" aria-pressed=${k.id === store.kf.id}
          aria-label="${name}, ${formatClock(store.at(k))}. Arrow keys move it by 5 minutes" title="${name}${k.sun ? `, ${sunLabel(k)}` : ""}. Drag to move"
          @keydown=${(e: KeyboardEvent) => {
            const d = e.key === "ArrowLeft" ? -5 : e.key === "ArrowRight" ? 5 : 0;
            if (d) (e.preventDefault(), store.set({ kfId: k.id }), store.move([keyOf(store.groupId, k.id)], d));
            if (e.key === "Delete" || e.key === "Backspace") (e.preventDefault(), store.set({ kfId: k.id }), store.remove());
          }}
          @click=${() => store.set({ kfId: k.id })}
          @pointerdown=${(e: PointerEvent) => {
            const x0 = e.clientX;
            const move = store.startMove([keyOf(store.groupId, k.id)]);
            let moving = false;
            drag(e, (ev) => {
              moving ||= Math.abs(ev.clientX - x0) > 4;
              if (!moving) return;
              if (store.kfId !== k.id) store.set({ kfId: k.id });
              move(((ev.clientX - x0) / this._w) * 1440);
            });
          }}>${n ? nothing : html`<b>${name}</b>`}<span>${n ? nothing : sunIcon(k, 12)}${formatClock(store.at(k))}</span></button>`;
      })}
      ${this._ghost !== null ? html`<span class="ghost" style="left:${this._x(this._ghost)}px">+ ${formatClock(this._ghost)}</span>` : nothing}
    </div>`;
  }
  private _ruler() {
    const pct = (m: number) => `${(m / 1440) * 100}%`;
    const kf = store.kf;
    const span = store.span(kf);
    const [a, b] = [parseClock(span.earliest)!, parseClock(span.latest)!];
    const n = store.narrow;
    return html`<div class="ruler" aria-hidden="true">
      ${kf.sun && b > a ? html`<div class="year" title="Through the year: ${span.earliest} to ${span.latest}" style="left:${pct(a)};width:${pct(b - a)}"></div>` : nothing}
      ${n ? nothing : store.timeline.keyframes.map((k) => html`<i class=${k.id === kf.id ? "sel" : ""} style="left:${pct(store.at(k))}"></i>`)}
      ${store.playing ? html`<b class="now" style="left:${pct(store.minute)}">${formatClock(store.minute)}</b>` : nothing}
      ${(n ? [0, 6, 12, 18, 24] : [0, 3, 6, 9, 12, 15, 18, 21, 24]).map((h) => html`<span style="left:${pct(h * 60)}">${String(h).padStart(2, "0")}</span>`)}
    </div>`;
  }
  /** One light's day: height is brightness, colour is colour. */
  private _strip(id: string, i: number, h = ROW) {
    const samples = store.day.samples;
    const y = (b: number) => 5 + (1 - b / 100) * (h - 7);
    const pts = samples.filter((_, j) => j % 2 === 0).map((s) => `${this._x(s.minute).toFixed(1)},${(s.lights[id].on ? y(s.lights[id].brightness ?? 0) : h).toFixed(1)}`);
    const lit = samples.filter((_, j) => j % 6 === 0);
    const hue = (s: (typeof samples)[number]) => {
      const l = s.lights[id];
      return cssRgb(l.rgb_color ?? kelvinToRgb(l.color_temp_kelvin ?? 2700));
    };
    const full = h === ROW;
    return html`<svg class="strip" style="height:${h}px" viewBox="0 0 ${this._w} ${h}" preserveAspectRatio="none" @click=${(e: MouseEvent) => this._selectNear(e)}>
      <defs>
        <linearGradient id="h${i}">${lit.map((s) => svg`<stop offset=${s.minute / 1440} stop-color=${hue(s)} />`)}</linearGradient>
        <linearGradient id="d${i}">${lit.map((s) => svg`<stop offset=${s.minute / 1440} stop-color=${cssRgb(s.lights[id].display_rgb)} />`)}</linearGradient>
      </defs>
      <rect class="bg" width=${this._w} height=${h} rx=${full ? 10 : 3} />
      ${full
        ? svg`<g style="clip-path: inset(0 round 10px)"><rect width=${this._w} height=${h} fill="url(#d${i})" opacity="0.3" />
            <path d="M0,${h} L${pts.join("L")} L${this._w},${pts[pts.length - 1].split(",")[1]} L${this._w},${h}Z" fill="url(#h${i})" /></g>`
        : svg`<rect width=${this._w} height=${h} rx="3" fill="url(#d${i})" />`}
      ${store.timeline.keyframes.map((k) => svg`<line class="kf ${k.id === store.kf.id ? "sel" : ""}" x1=${this._x(store.at(k))} x2=${this._x(store.at(k))} y1="0" y2=${full ? h + 6 : h + 2} />`)}
      <line class="nowline" x1=${this._x(store.minute)} x2=${this._x(store.minute)} y1="0" y2=${full ? h : h + 2} />
      ${full ? store.timeline.keyframes.map((k) => this._point(id, k, y)) : nothing}
    </svg>`;
  }
  private _point(id: string, k: typeof store.kf, y: (b: number) => number) {
    const v = level(store.look(id, store.group.scenes[k.scene_id]));
    const x = this._x(store.at(k));
    return svg`<g class="pt ${k.id === store.kf.id ? "sel" : ""}" @click=${(e: Event) => e.stopPropagation()}
      @pointerdown=${(e: PointerEvent) => {
        store.set({ kfId: k.id });
        const y0 = e.clientY;
        // Finer than the strip is tall: 150 px is the full range.
        drag(e, (ev) => Math.abs(ev.clientY - y0) > 2 && store.setBrightness(id, Math.round(Math.max(0, Math.min(100, v - ((ev.clientY - y0) / 150) * 100))), k.scene_id));
      }}>
      <title>${lightName(id)}, ${formatClock(store.at(k))}: ${v ? `${Math.round(v)}%` : "off"}. Drag up or down</title>
      <circle class="hit" cx=${x} cy=${y(v)} r="12" /><circle class="dot" cx=${x} cy=${y(v)} r=${k.id === store.kf.id ? 6 : 3.5} /></g>`;
  }

  // --- the selected keyframe ---

  private _title() {
    const kf = store.kf;
    const others = Object.values(store.group.scenes).filter((x) => x.id !== store.scene.id);
    return html`<div class="title">
      <div class="head"><input type="text" autocomplete="off" aria-label="Scene name" title="Click to rename" .value=${store.scene.name}
          @change=${(e: Event) => store.edit((g, _t, k) => (g.scenes[k.scene_id].name = (e.target as HTMLInputElement).value.trim() || "Scene"))} />
        <span class="swap" title="Use another Scene, or copy the lights">${icon(mdiChevronDown, 20)}<select aria-label="Use another Scene, or copy what the lights show now" @change=${(e: Event) => { const el = e.target as HTMLSelectElement; if (el.value === "capture") void store.capture(); else store.useScene(el.value); el.value = ""; }}>
              <option value="" selected disabled>Change this Scene</option><option value="capture">Copy what the lights show now</option>
              ${others.length ? html`<optgroup label="Use another Scene">${others.map((x) => html`<option value=${x.id}>${x.name}</option>`)}</optgroup>` : nothing}</select></span>
        <span class="spacer"></span>
        <button class="icon-btn" title="Show on lights" aria-label="Show ${store.scene.name} on the lights" aria-pressed=${store.onLights} @click=${() => store.set({ onLights: !store.onLights })}>${icon(mdiLightbulb, 20)}</button>
        <button class="icon-btn danger" title="Delete keyframe" aria-label="Delete keyframe" ?disabled=${store.timeline.keyframes.length < 2} @click=${() => store.remove()}>${icon(mdiDelete, 20)}</button></div>
      <span class="sub muted">${sunIcon(kf)}<span>${formatClock(store.at(kf))}${kf.sun ? `, ${sunLabel(kf).replace(/^./, (c) => c.toLowerCase())}` : ""}</span></span>
    </div>`;
  }
  private _bar(ref: string) {
    return html`<kl-light-bar .ref=${ref} .sceneId=${store.scene.id} .open=${this._open === ref} @colour=${() => (this._open = this._open === ref ? "" : ref)}></kl-light-bar>`;
  }
  private _tray(ref: string) {
    return this._open === ref ? html`<div class="tray rise"><kl-colour-tray .ref=${ref} .sceneId=${store.scene.id}></kl-colour-tray></div>` : nothing;
  }
  private _issues() {
    const other = store.otherIssues.filter(isError).map((i) => html`<div class="issue error">${icon(mdiAlert, 18)}<span style="flex:1;min-height:40px;display:flex;align-items:center">${i.message}</span></div>`);
    // Warnings change nothing about saving: only those of the Scene on screen, together and quiet.
    const hints = store.otherIssues.filter((i) => !isError(i) && (!i.scene_id || i.scene_id === store.scene.id));
    if (hints.length) other.push(html`<ul class="small muted" style="margin:0;padding-left:18px">${hints.map((i) => html`<li>${i.message}</li>`)}</ul>`);
    const overlaps = store.overlaps.map((i) => {
      const [a, b] = i.keyframe_ids.map((id) => store.group.scenes[store.timeline.keyframes.find((k) => k.id === id)!.scene_id].name);
      return html`<div class="issue warning">${icon(mdiAlert, 18)}<span style="flex:1">On some days of the year ${b} would come before ${a}.</span>
        <button class="btn" @click=${() => store.keepApart(i.keyframe_ids)}>Keep them apart</button></div>`;
    });
    return [...overlaps, ...other];
  }
  private _when() {
    const kf = store.kf;
    const sun = kf.sun;
    const val = (e: Event) => (e.target as HTMLInputElement).value;
    const extras = [
      sun?.clamp?.earliest && `never before ${sun.clamp.earliest}`,
      sun?.clamp?.latest && `never after ${sun.clamp.latest}`,
      kf.auto_on && "Auto On",
      kf.reset_dimmer && "Reset Dimmer",
    ].filter(Boolean);
    return html`<div class="fields"><kl-anchor-fields .keys=${[store.key]}></kl-anchor-fields>${transitionField([store.key])}</div>
      ${sun
        ? html`<div class="through"><kl-year-chart></kl-year-chart><div class="stack">
            <label class="field"><span class="label">Compression</span><input type="range" min="0" max="100" step="5" aria-valuetext="${sun.compression}%" .value=${String(sun.compression)} @input=${(e: Event) => store.edit((_g, _t, f) => (f.sun!.compression = Number(val(e))))} />
              <span class="ends small muted"><span>Same time all year</span><span>${sun.compression}%</span><span>Follows the sun</span></span></label>
          </div></div>`
        : nothing}
      <details><summary>${icon(mdiChevronDown, 20)}More<span class="muted ellipsis" style="font-weight:400">${extras.join(", ")}</span></summary><div class="more">
        ${sun
          ? (["earliest", "latest"] as const).map((w) => html`<label class="field"><span class="label">${w === "earliest" ? "Never before" : "Never after"}</span><input type="time" .value=${sun.clamp?.[w] ?? ""} @change=${(e: Event) => store.edit((_g, _t, f) => (f.sun!.clamp = { earliest: f.sun!.clamp?.earliest ?? null, latest: f.sun!.clamp?.latest ?? null, [w]: val(e) || null }))} /></label>`)
          : nothing}
        <label class="field"><span class="label">Easing Curve</span><select @change=${(e: Event) => store.edit((_g, _t, f) => (f.transition.easing = { preset: val(e) as EasingPreset, bezier: null }))}>${kf.transition.easing.bezier ? html`<option value="" selected disabled>Custom</option>` : nothing}${(Object.keys(EASING_LABELS) as EasingPreset[]).map((p) => html`<option value=${p} .selected=${!kf.transition.easing.bezier && kf.transition.easing.preset === p}>${EASING_LABELS[p]}</option>`)}</select></label>
        <div><label class="check"><input type="checkbox" .checked=${kf.auto_on} @change=${() => store.edit((_g, _t, f) => (f.auto_on = !f.auto_on))} /><span>Auto On: switch the group on when this arrives</span></label>
          <label class="check"><input type="checkbox" .checked=${kf.reset_dimmer} @change=${() => store.edit((_g, _t, f) => (f.reset_dimmer = !f.reset_dimmer))} /><span>Reset Dimmer when this arrives</span></label></div>
      </div></details>`;
  }

  protected override render() {
    const lights = store.group.lights;
    const many = lights.length > 1;
    if (store.narrow)
      return html`<section class="card narrow">
        <div class="sticky">${this._lane()}<div class="mini">${lights.map((id, i) => this._strip(id, i, lights.length > 4 ? 10 : 14))}</div>${this._ruler()}</div>
        <div class="rows">${this._title()}${sharedNote()}${(many ? [ALL, ...lights] : lights).map((r) => html`${this._bar(r)}${this._tray(r)}`)}</div>
        <div class="when">${this._issues()}${this._when()}</div>
      </section>`;
    return html`<section class="card">
      <div class="grid">
        ${this._title()}${this._lane()}
        ${many ? this._bar(ALL) : html`<span></span>`}${this._ruler()}
        ${this._tray(ALL)}
        ${lights.map((id, i) => html`${this._bar(id)}${this._strip(id, i)}${this._tray(id)}`)}
      </div>
      <div class="when">${this._issues()}${sharedNote()}${this._when()}</div>
    </section>`;
  }
}
define("kl-room-editor", KlRoomEditor);
