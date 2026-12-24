/**
 * Whole house: every Light Group's day under one ruler. Select a keyframe, optionally with its
 * matches in other rooms, and move or change them together. Rooms keep their own schedules.
 */
import { css, html, nothing, svg } from "lit";
import { state } from "lit/decorators.js";
import { icon, mdiChevronRight, mdiClose, mdiDelete } from "../icons";
import { sharedStyles } from "../styles";
import type { LightGroup } from "../types";
import { define, isError, cssRgb, formatClock } from "../util";
import { drag, sunIcon, spread, sunLabel, transitionField } from "./controls";
import { dayGradient, keyOf, store, type Key } from "../store";
import { StoreElement } from "../store-element";

export class KlHouseView extends StoreElement {
  @state() private _w = 800;
  private _ro = new ResizeObserver(([e]) => (this._w = Math.max(200, e.contentRect.width)));

  static override styles = [
    sharedStyles,
    css`
      :host { display: block; }
      .grid { display: grid; grid-template-columns: 168px minmax(0, 1fr); gap: 20px 16px; }
      .narrow { padding: 12px; }
      .narrow .grid { grid-template-columns: minmax(0, 1fr); gap: 0; }
      .ruler { user-select: none; position: sticky; top: calc(var(--header-height, 56px) + env(safe-area-inset-top)); z-index: 3; background: var(--kl-card); height: 32px; margin: -8px 0 -12px; font-size: 12px; color: var(--kl-text-2); grid-column: 2; font-variant-numeric: tabular-nums; }
      .narrow .ruler { grid-column: 1; margin: 0; }
      .ruler span { position: absolute; bottom: 6px; transform: translateX(-50%); }
      .ruler .first { transform: none; }
      .ruler .last { transform: translateX(-100%); }
      .ruler b { position: absolute; bottom: 5px; transform: translateX(-50%); background: var(--kl-error); color: #fff; font-weight: 500; border-radius: 8px; padding: 0 6px; }
      .room { display: contents; }
      .name { padding-top: 34px; display: flex; flex-direction: column; align-items: flex-start; min-width: 0; }
      .narrow .name { flex-direction: row; flex-wrap: wrap; align-items: center; padding: 16px 0 4px; gap: 0 8px; }
      .narrow .name > * { max-width: 100%; }
      .open { display: flex; align-items: center; gap: 2px; border: 0; background: none; padding: 0; min-height: 28px; font-size: 16px; font-weight: 500; cursor: pointer; text-align: left; max-width: 100%; }
      .open .icon { color: var(--kl-text-2); transition: transform 0.15s; }
      .open:hover .icon { transform: translateX(3px); }
      .hold { font-size: 12px; display: flex; align-items: center; gap: 6px; white-space: nowrap; }
      .hold::before { content: ""; width: 8px; height: 8px; border-radius: 50%; background: var(--kl-warning); }
      .lane { position: relative; height: 38px; user-select: none; }
      .pill { position: absolute; top: 0; height: 26px; transform: translateX(-50%); display: flex; gap: 3px; align-items: center; justify-content: center; border: 0; border-radius: 7px; background: none; font-size: 12px; font-variant-numeric: tabular-nums; cursor: grab; touch-action: none; padding: 0; color: var(--kl-text-2); }
      .pill::after { content: ""; position: absolute; inset: -8px 0; }
      .pill:hover { background: var(--fill); color: var(--kl-text); }
      .pill.match { background: var(--tint); color: var(--kl-text); }
      .pill[aria-pressed="true"] { background: var(--accent); color: #fff; font-weight: 500; z-index: 1; }
      .lead { position: absolute; left: 0; top: 26px; width: 100%; height: 12px; overflow: visible; pointer-events: none; }
      .lead path { fill: none; stroke: var(--kl-text-2); opacity: 0.4; }
      .lead path.sel { stroke: var(--kl-primary); stroke-width: 2; opacity: 1; }
      .strips { position: relative; display: flex; flex-direction: column; border-radius: var(--r); overflow: hidden; background: var(--night); cursor: pointer; border: 0; padding: 0; width: 100%; }
      .strips div { flex: 1; }
      .strips i { position: absolute; top: 0; bottom: 0; width: 1px; background: #fff; opacity: 0.25; }
      .strips i.sel { width: 2px; background: var(--kl-primary); opacity: 1; }
      .strips i.now { width: 2px; background: var(--kl-error); opacity: 1; }
      .foot { margin: 20px 0 0; }
      .panel { position: sticky; bottom: 16px; z-index: 4; margin-top: 16px; background: var(--kl-card); border: 1px solid var(--kl-divider); border-radius: var(--kl-radius); padding: 16px 20px 20px; display: flex; flex-direction: column; gap: 14px; box-shadow: 0 8px 32px rgb(0 0 0 / 0.28); }
      .panel.n { padding: 12px; }
      .head { display: flex; align-items: center; gap: 4px; }
      .fields { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(280px, 100%), 1fr)); gap: 14px 24px; align-items: end; }
      .n .fields { grid-template-columns: minmax(0, 1fr); }
      .looks { display: flex; gap: 8px; }
      .looks button { color: var(--kl-text); }
      .looks button:active { background: var(--fill-2); }
      .n .looks .segmented { flex: 1; }
      .n .looks button { padding: 0 6px; }
      .chips { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
      .chip { display: inline-flex; align-items: center; gap: 8px; min-height: 32px; padding: 0 12px 0 8px; border-radius: 16px; border: 0; background: var(--fill); color: var(--kl-text-2); cursor: pointer; }
      .chip:hover { background: var(--fill-2); }
      .chip[aria-pressed="true"] { background: var(--tint); color: var(--kl-text); box-shadow: inset 0 0 0 1.5px var(--kl-primary); }
      .chip .swatch { width: 16px; height: 16px; border: 0; }
    `,
  ];
  override firstUpdated() {
    this._ro.observe(this.renderRoot.querySelector(".ruler")!);
  }
  /** The panel must not cover the keyframe that opened it. */
  protected override updated() {
    const pill = this.renderRoot.querySelector('.pill[aria-pressed="true"]');
    const n = store.picked.size;
    if (n && !this._had && pill) {
      const over = pill.closest(".day")!.getBoundingClientRect().bottom - this.renderRoot.querySelector(".panel")!.getBoundingClientRect().top;
      if (over > 0) this.dispatchEvent(new CustomEvent("kl-scroll-by", { detail: over + 12, bubbles: true, composed: true }));
    }
    this._had = n;
  }
  private _had = 0;
  override disconnectedCallback() {
    super.disconnectedCallback();
    this._ro.disconnect();
  }
  private _pick(key: Key, add: boolean) {
    const p = new Set(add ? store.picked : []);
    if (add && p.has(key)) p.delete(key);
    else p.add(key);
    store.set({ picked: p });
  }

  private _room(g: LightGroup, matches: Set<Key>) {
    const t = store.timelineOf(g);
    const day = store.evaluate(g, t);
    const n = store.narrow;
    const kfs = t.keyframes;
    const at = kfs.map((k) => store.atOf(g, t, k));
    const xs = at.map((m) => (m / 1440) * this._w);
    const pw = Math.min(n ? 42 : 60, this._w / kfs.length);
    const lx = spread(xs, pw, this._w);
    const holds = store.holdsOf(g.id);
    const errors = (store.issues[g.id] ?? []).some(isError);
    const pct = (m: number) => `${(m / 1440) * 100}%`;
    return html`<div class="room">
      <div class="name">
        <button class="open" @click=${() => store.openRoom(g.id)}><span class="ellipsis">${g.name}</span>${icon(mdiChevronRight, 20)}</button>
        ${Object.keys(g.timelines).length > 1 ? html`<span class="small muted">${t.name}</span>` : nothing}
        ${holds.length ? html`<span class="hold" title=${holds.map((h) => h.text).join(" ")}>Manual Hold<button class="link" aria-label="Release ${g.name}" @click=${() => store.release(g.id)}>Release</button></span>` : nothing}
        ${errors ? html`<button class="link small" @click=${() => store.openRoom(g.id)}>Needs a fix before saving</button>` : nothing}
      </div>
      <div class="day">
        <div class="lane">
          <svg class="lead" aria-hidden="true">${kfs.map((k, i) => svg`<path class=${store.picked.has(keyOf(g.id, k.id)) ? "sel" : ""} d="M${lx[i]},0 L${lx[i]},2 L${xs[i]},9 L${xs[i]},12" />`)}</svg>
          ${kfs.map((k, i) => {
            const key = keyOf(g.id, k.id);
            const name = g.scenes[k.scene_id].name;
            const sel = store.picked.has(key);
            return html`<button class="pill ${!sel && matches.has(key) ? "match" : ""}" style="left:${lx[i]}px;width:${pw - 4}px" aria-pressed=${sel}
              aria-label="${g.name}, ${name}, ${formatClock(at[i])}" title="${name}${k.sun ? `, ${sunLabel(k)}` : ""}. Drag to move, double-click to edit"
              @click=${(e: MouseEvent) => e.detail < 2 && !this._dragged && this._pick(key, e.shiftKey || e.metaKey || e.ctrlKey)}
              @dblclick=${() => store.openRoom(g.id, k.id)}
              @keydown=${(e: KeyboardEvent) => {
                const d = e.key === "ArrowLeft" ? -5 : e.key === "ArrowRight" ? 5 : 0;
                if (!d) return;
                e.preventDefault();
                if (!store.picked.has(key)) this._pick(key, false);
                store.move([...store.picked], d);
              }}
              @pointerdown=${(e: PointerEvent) => {
                this._dragged = false;
                const x0 = e.clientX;
                let move: ((d: number) => void) | null = null;
                drag(e, (ev) => {
                  if (!move) {
                    if (Math.abs(ev.clientX - x0) < 5) return;
                    if (!store.picked.has(key)) this._pick(key, false);
                    this._dragged = true;
                    move = store.startMove([key, ...[...store.picked].filter((p) => p !== key)]);
                  }
                  move(((ev.clientX - x0) / this._w) * 1440);
                });
              }}>${n ? nothing : sunIcon(k, 12)}${formatClock(at[i])}</button>`;
          })}
        </div>
        <button class="strips" style="height:${Math.max(32, g.lights.length * 11)}px" aria-label="Edit ${g.name}" @click=${() => store.openRoom(g.id)}>
          ${g.lights.map((id) => html`<div style="background:${dayGradient(day, id)}"></div>`)}
          ${kfs.map((k, i) => html`<i class=${store.picked.has(keyOf(g.id, k.id)) ? "sel" : ""} style="left:${pct(at[i])}"></i>`)}
          <i class="now" style="left:${pct(store.minute)}"></i>
        </button>
      </div>
    </div>`;
  }
  private _dragged = false;

  private _panel(keys: Key[], matches: Key[]) {
    const items = keys.map((k) => ({ key: k, r: store.resolve(k)! }));
    const one = items.length === 1 ? items[0].r : null;
    // Every room that has a match stays listed, so it can be switched off and on again.
    const has = new Set(items.map((i) => i.r.group.id));
    const offered = [...keys, ...matches.filter((k) => !has.has(k.split("|")[0]))];
    const rooms = has.size;
    const scenes = new Set(items.map((i) => `${i.r.group.id}|${i.r.kf.scene_id}`));
    const using = Object.values(store.config.groups).flatMap((g) => Object.values(g.timelines).flatMap((t) => t.keyframes.map((k) => `${g.id}|${k.scene_id}`)));
    const shared = using.filter((u) => scenes.has(u)).length - items.length;
    const n = store.narrow;
    return html`<div class="panel rise ${n ? "n" : ""}" role="region" aria-label="Selected keyframes">
      <div class="head"><h3 class="ellipsis" style="flex:1">${one ? `${one.group.scenes[one.kf.scene_id].name} in ${one.group.name}` : `${items.length} keyframes in ${rooms} ${rooms === 1 ? "room" : "rooms"}`}</h3>
        ${one ? html`<button class="btn" @click=${() => store.openRoom(one.group.id, one.kf.id)}>Edit lights</button>` : nothing}
        <button class="icon-btn danger" title="Delete" aria-label="Delete ${items.length === 1 ? "keyframe" : `${items.length} keyframes`}" @click=${() => store.removeKeys(keys)}>${icon(mdiDelete, 20)}</button>
        <button class="icon-btn" title="Close" aria-label="Clear selection" @click=${() => store.set({ picked: new Set() })}>${icon(mdiClose, 20)}</button></div>
      ${offered.length > 1
        ? html`<div class="chips" role="group" aria-label="Change together">${n ? nothing : html`<span class="muted" style="margin-right:6px">Change together</span>`}${offered.map((k) => {
              const r = store.resolve(k)!;
              const l = store.evaluate(r.group, r.timeline).samples[Math.min(287, Math.ceil(store.minuteOf(k) / 5))].lights[r.group.lights[0]];
              return html`<button class="chip" aria-pressed=${store.picked.has(k)} @click=${() => this._pick(k, true)}><span class="swatch ${l?.on ? "" : "off"}" style=${l?.on ? `background:${cssRgb(l.display_rgb)}` : ""}></span>${r.group.name}${keys.length > 1 && new Set(offered.map((o) => store.minuteOf(o))).size > 1 ? ` ${formatClock(store.minuteOf(k))}` : ""}</button>`;
            })}
            ${offered.some((k) => !store.picked.has(k)) ? html`<button class="link" style="margin-left:6px" @click=${() => store.set({ picked: new Set(offered) })}>All ${offered.length}</button>` : nothing}</div>`
        : nothing}
      <div class="fields"><kl-anchor-fields .keys=${keys}></kl-anchor-fields>${transitionField(keys)}
        <div class="looks">
          <div class="segmented" role="group" aria-label="Brightness"><button @click=${() => store.shiftLook(keys, 0.9, 0)}>Dimmer</button><button @click=${() => store.shiftLook(keys, 1.1, 0)}>Brighter</button></div>
          <div class="segmented" role="group" aria-label="White"><button @click=${() => store.shiftLook(keys, 1, -200)}>Warmer</button><button @click=${() => store.shiftLook(keys, 1, 200)}>Cooler</button></div>
        </div>
      </div>
      ${shared ? html`<span class="small muted">Dimmer, brighter, warmer and cooler also change ${shared} other ${shared === 1 ? "keyframe" : "keyframes"} with the same Scene.</span>` : nothing}
    </div>`;
  }

  protected override render() {
    const groups = Object.values(store.config.groups);
    const n = store.narrow;
    const keys = [...store.picked].filter((k) => store.resolve(k));
    const matches = keys.length ? store.matching(keys[0]) : [];
    const used = new Set(groups.flatMap((g) => g.lights));
    const free = store.lights.filter((l) => !used.has(l.entity_id));
    const hours = n ? [0, 6, 12, 18, 24] : [0, 3, 6, 9, 12, 15, 18, 21, 24];
    return html`<section class="card ${n ? "narrow" : ""}">
        <div class="grid">
          <div class="ruler" aria-hidden="true">${hours.filter((h) => Math.abs(h * 60 - store.minute) > (n ? 110 : 50)).map((h) => html`<span class=${h === 24 ? "last" : h === 0 ? "first" : ""} style="left:${(h / 24) * 100}%">${String(h).padStart(2, "0")}</span>`)}
            <b style="left:${Math.max(4, Math.min(96, (store.minute / 1440) * 100))}%">${formatClock(store.minute)}</b></div>
          ${groups.map((g) => this._room(g, new Set(matches)))}
        </div>
        ${free.length ? html`<p class="foot small muted">Not in a group yet: ${free.map((l) => l.name).join(", ")}</p>` : nothing}
      </section>
      ${keys.length ? this._panel(keys, matches) : nothing}`;
  }
}
define("kl-house-view", KlHouseView);
