/** The light row and the "when" controls used by the variants. */
import { css, html, nothing, type TemplateResult } from "lit";
import { property, state } from "lit/decorators.js";
import { icon, mdiRestore, mdiWeatherSunny } from "../icons";
import { sharedStyles } from "../styles";
import type { Direction, SunEventKind } from "../types";
import { define, SUN_EVENT_LABELS, dateFromDayOfYear, dayOfYear, formatDate, formatOffset, hexToRgb, parseClock, rgbToHex } from "../util";
import { isDark, kelvinToRgb } from "../color";
import { ALL, anchorKey, level, lightName, store, type Key, type LightRef } from "../store";
import { StoreElement } from "../store-element";

const SWATCHES = ["#ff8c3c", "#ff5a28", "#ff3b6b", "#b45cff", "#4d6bff", "#2fb8c6", "#53c96b"];

/** Colour of a light's fill: its hue at full strength, so a dim light is still recognisable. */
function hue(ref: LightRef, sceneId: string) {
  const l = store.look(ref, store.group.scenes[sceneId]);
  return l.rgb_color ?? kelvinToRgb(l.color_temp_kelvin ?? 2700);
}

/** One light in one Scene: the bar is its brightness and colour; drag it to change, all the way down is off. */
export class KlLightBar extends StoreElement {
  @property() ref = ALL;
  @property() sceneId = "";
  @property({ type: Boolean }) open = false;

  static override styles = [
    sharedStyles,
    css`
      :host { display: block; min-width: 0; }
      .line { display: flex; align-items: center; gap: 4px; margin-left: -8px; }
      .bar { position: relative; flex: 1; min-width: 0; height: 44px; border-radius: var(--r); overflow: hidden; background: var(--fill); }
      .bar:hover { background: var(--fill-2); }
      .fill { position: absolute; inset: 0 auto 0 0; background: var(--c); }
      .txt { position: absolute; inset: 0; display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 0 14px; pointer-events: none; font-weight: 500; }
      .txt.over { color: #1b1206; clip-path: inset(0 calc(100% - var(--p)) 0 0); }
      .txt.over.light { color: #fff; }
      .txt .v { font-variant-numeric: tabular-nums; flex: none; }
      input.level { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; cursor: ew-resize; touch-action: pan-y; }
      .bar:focus-within:has(:focus-visible) { outline: 2px solid var(--kl-primary); outline-offset: 2px; }
      .dot { width: 40px; height: 44px; border: 0; padding: 0; background: none; display: grid; place-items: center; flex: none; }
      .dot i { width: 24px; height: 24px; border-radius: 50%; background: var(--c); transition: box-shadow 0.15s; }
      .dot.off i { background: none; box-shadow: inset 0 0 0 2px var(--fill-2); }
      button.dot { cursor: pointer; }
      button.dot:hover i { box-shadow: 0 0 0 4px var(--fill-2); }
      button.dot[aria-expanded="true"] i { box-shadow: 0 0 0 2px var(--kl-card), 0 0 0 4px var(--kl-primary); }
    `,
  ];

  protected override render() {
    const scene = store.group.scenes[this.sceneId];
    if (!scene) return nothing;
    const l = store.look(this.ref, scene);
    const v = Math.round(level(l));
    const name = this.ref === ALL ? "All lights" : lightName(this.ref);
    const colour = hue(this.ref, this.sceneId);
    const value = v ? `${v}%` : "Off";
    const caps = store.caps(this.ref);
    const text = html`<span class="ellipsis">${name}</span><span class="v">${value}</span>`;
    const opens = caps.color || caps.color_temp || store.isOwn(this.ref, scene);
    return html`<div class="line" style="--c: rgb(${colour.join(" ")}); --p: ${v}%">
      ${opens
        ? html`<button class="dot ${v ? "" : "off"}" title="Colour" aria-label="Colour of ${name} in ${scene.name}" aria-expanded=${this.open} @click=${() => this.dispatchEvent(new CustomEvent("colour"))}><i></i></button>`
        : html`<span class="dot ${v ? "" : "off"}"><i></i></span>`}
      <div class="bar">
        <div class="fill" style="width:${v}%"></div>
        <div class="txt">${text}</div>
        <div class="txt over ${isDark(colour) ? "light" : ""}" aria-hidden="true">${text}</div>
        <input class="level" type="range" min="0" max="100" .value=${String(v)} aria-label="${name} brightness in ${scene.name}" aria-valuetext=${value}
          @input=${(e: Event) => store.setBrightness(this.ref, Number((e.target as HTMLInputElement).value), this.sceneId)} />
      </div>
    </div>`;
  }
}
define("kl-light-bar", KlLightBar);

/** Colour choice for one light: white and colour together, no mode switch. */
export class KlColourTray extends StoreElement {
  @property() ref = ALL;
  @property() sceneId = "";
  static override styles = [
    sharedStyles,
    css`
      :host { display: block; }
      .tray { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 20px; }
      .white { flex: 1 1 180px; display: flex; align-items: center; gap: 8px; }
      .white input { appearance: none; height: 24px; border-radius: 12px; background: linear-gradient(90deg, rgb(255 137 14), rgb(255 180 107), rgb(255 219 186), rgb(255 249 253)); }
      .white input::-webkit-slider-thumb { appearance: none; width: 24px; height: 24px; border-radius: 50%; background: #fff; border: 2px solid #333; }
      .white input::-moz-range-thumb { width: 20px; height: 20px; border-radius: 50%; background: #fff; border: 2px solid #333; }
      .white span { width: 48px; flex: none; white-space: nowrap; font-variant-numeric: tabular-nums; }
      .sw { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
      .sw button { width: 28px; height: 28px; border-radius: 50%; border: 0; padding: 0; cursor: pointer; }
      .sw button[aria-pressed="true"] { box-shadow: 0 0 0 2px var(--kl-card), 0 0 0 4px var(--kl-primary); }
      .sw input { width: 28px; height: 28px; border: 0; border-radius: 50%; padding: 0; background: conic-gradient(red, yellow, lime, cyan, blue, magenta, red); overflow: hidden; }
      .sw input::-webkit-color-swatch-wrapper { padding: 8px; }
      .sw input::-webkit-color-swatch { border: 0; border-radius: 50%; }
    `,
  ];
  protected override render() {
    const scene = store.group.scenes[this.sceneId];
    if (!scene) return nothing;
    const caps = store.caps(this.ref);
    const l = store.look(this.ref, scene);
    const hex = l.rgb_color ? rgbToHex(l.rgb_color) : "";
    const set = (h: string) => store.setLook(this.ref, { rgb_color: hexToRgb(h), color_temp_kelvin: null }, this.sceneId);
    return html`<div class="tray">
      ${caps.color_temp
        ? html`<label class="white"><input type="range" aria-label="White, in kelvin" min=${caps.min_kelvin ?? 2000} max=${caps.max_kelvin ?? 6500} step="50" .value=${String(l.color_temp_kelvin ?? 2700)}
              @input=${(e: Event) => store.setLook(this.ref, { color_temp_kelvin: Number((e.target as HTMLInputElement).value), rgb_color: null }, this.sceneId)} />
            <span class="small muted">${l.rgb_color ? "" : `${l.color_temp_kelvin ?? 2700} K`}</span></label>`
        : nothing}
      ${caps.color
        ? html`<div class="sw">${SWATCHES.map((h) => html`<button style="background:${h}" aria-label="Colour ${h}" aria-pressed=${h === hex} @click=${() => set(h)}></button>`)}
            <input type="color" aria-label="Any colour" title="Any colour" .value=${hex || "#ffaa66"} @input=${(e: Event) => set((e.target as HTMLInputElement).value)} /></div>`
        : nothing}
      ${this.ref !== ALL && store.group.lights.length > 1 && store.isOwn(this.ref, scene)
        ? html`<button class="btn" @click=${() => store.resetLook(this.ref, this.sceneId)}>${icon(mdiRestore, 18)}Follow All lights</button>`
        : nothing}
    </div>`;
  }
}
define("kl-colour-tray", KlColourTray);

const EVENTS: SunEventKind[] = ["dawn", "sunrise", "noon", "sunset", "dusk", "elevation"];

/** What one or more keyframes follow, and when. `keys` share an Anchor, or are changed to share one. */
export class KlAnchorFields extends StoreElement {
  @property({ attribute: false }) keys: Key[] = [];
  static override styles = [
    sharedStyles,
    css`
      :host { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 12px; align-items: end; min-width: 0; }
      .pair { display: flex; gap: 6px; }
      .pair input { flex: 0 0 52px; padding: 0 8px; }
      .pair select { padding: 0 24px 0 10px; background-position: right 8px center; }
    `,
  ];
  protected override render() {
    const kfs = this.keys.map((k) => store.resolve(k)?.kf).filter((k) => !!k);
    if (!kfs.length) return nothing;
    const kf = kfs[0];
    const sun = kf.sun;
    const mixed = !kfs.every((k) => anchorKey(k) === anchorKey(kf));
    const val = (e: Event) => (e.target as HTMLInputElement).value;
    const after = (sun?.offset_minutes ?? 0) >= 0;
    const off = (abs: number, a: boolean) => store.setTime(this.keys, Math.max(0, abs) * (a ? 1 : -1));
    return html`<label class="field"><span class="label">Follows</span>
        <select @change=${(e: Event) => val(e) && store.setAnchor(this.keys, val(e) as "clock" | SunEventKind)}>
          ${mixed ? html`<option value="" .selected=${true}>Different per room</option>` : nothing}
          <option value="clock" .selected=${!mixed && !sun}>The clock</option>
          ${EVENTS.map((ev) => html`<option value=${ev} .selected=${!mixed && sun?.event === ev}>${SUN_EVENT_LABELS[ev]}</option>`)}
        </select></label>
      ${!mixed && sun?.event === "elevation"
        ? html`<div class="field"><span class="label">Degrees above the horizon</span><div class="pair">
            <input type="number" min="-90" max="90" step="1" aria-label="Degrees above the horizon" .value=${String(sun.elevation ?? 0)} @change=${(e: Event) => { const d = Math.max(-90, Math.min(90, Number(val(e)) || 0)); store.editKeys(this.keys, (f) => f.sun && (f.sun.elevation = d)); }} />
            <select aria-label="Rising or setting" @change=${(e: Event) => { const d = val(e) as Direction; store.editKeys(this.keys, (f) => f.sun && (f.sun.direction = d)); }}><option value="rising" .selected=${sun.direction !== "setting"}>morning</option><option value="setting" .selected=${sun.direction === "setting"}>evening</option></select></div></div>`
        : nothing}
      ${mixed
        ? html`<span class="small muted">Drag one to move them together.</span>`
        : sun
          ? html`<div class="field"><span class="label">Offset in minutes</span><div class="pair">
              <input type="number" min="0" step="5" aria-label="Minutes" .value=${String(Math.abs(sun.offset_minutes))} @change=${(e: Event) => off(Number(val(e)), after)} />
              <select aria-label="Before or after" @change=${(e: Event) => off(Math.abs(sun.offset_minutes), val(e) === "after")}><option value="after" .selected=${after}>after</option><option value="before" .selected=${!after}>before</option></select></div></div>`
          : html`<label class="field"><span class="label">Time</span><input type="time" .value=${kf.clock_time ?? ""} @change=${(e: Event) => { const m = parseClock(val(e)); if (m !== null) store.setTime(this.keys, m); }} /></label>`}`;
  }
}
define("kl-anchor-fields", KlAnchorFields);

/** Blend or Fade, for one or more keyframes. */
export function transitionField(keys: Key[]): TemplateResult {
  const all = keys.map((k) => store.resolve(k)?.kf.transition).filter((t) => !!t);
  const kind = all.every((t) => t.kind === all[0]?.kind) ? all[0]?.kind : null;
  const mins = all.every((t) => t.fade_minutes === all[0]?.fade_minutes) ? String(all[0]?.fade_minutes) : "";
  const text = { blend: ["Blend", "Change gradually, all the way from the keyframe before"], fade: ["Fade", "Hold the look before, then change in the last minutes"] } as const;
  return html`<div class="field"><span class="label">Transition</span><div style="display:flex;align-items:center;gap:8px">
    <div class="segmented" style="flex:1" role="group" aria-label="Transition">${(["blend", "fade"] as const).map((k) => html`<button title=${text[k][1]} aria-pressed=${kind === k} @click=${() => store.editKeys(keys, (f) => (f.transition.kind = k))}>${text[k][0]}</button>`)}</div>
    ${kind === "fade"
      ? html`<input type="number" min="1" style="width:68px" aria-label="Fade minutes" placeholder="–" .value=${mins} @change=${(e: Event) => { const m = Math.max(1, Number((e.target as HTMLInputElement).value) || 1); store.editKeys(keys, (f) => (f.transition.fade_minutes = m)); }} /><span class="muted">min</span>`
      : nothing}</div></div>`;
}

/** Spread labels so they never overlap, staying as close as possible to where they belong. */
export function spread(xs: number[], width: number, max: number) {
  const out = xs.map((x) => Math.max(width / 2, x));
  for (let i = 1; i < out.length; i++) out[i] = Math.max(out[i], out[i - 1] + width);
  let limit = max - width / 2;
  for (let i = out.length - 1; i >= 0; i--) {
    out[i] = Math.min(out[i], limit);
    limit = out[i] - width;
  }
  return out;
}

/** The day shown: step by day, or open the year. Weeks keep the weekday, and so the Timeline. */
export class KlDayPicker extends StoreElement {
  @state() private _open = false;
  static override styles = [
    sharedStyles,
    css`
      :host { display: block; position: relative; }
      .box { display: flex; align-items: center; border-radius: var(--r); background: var(--fill); }
      .box button { border: 0; background: none; cursor: pointer; height: 40px; padding: 0 12px; border-radius: var(--r); font-weight: 500; white-space: nowrap; }
      .box button:hover { background: var(--fill); }
      .pop { position: absolute; right: 0; top: 48px; z-index: 6; width: 300px; background: var(--kl-card); border: 1px solid var(--kl-divider); border-radius: var(--kl-radius); padding: 16px; box-shadow: 0 8px 24px rgb(0 0 0 / 0.3); }
      .months { display: flex; justify-content: space-between; }
    `,
  ];
  private _shift(d: number) {
    const [y, m, day] = store.date.split("-").map(Number);
    store.setDate(new Date(Date.UTC(y, m - 1, day + d)).toISOString().slice(0, 10));
  }
  protected override render() {
    const year = Number(store.date.slice(0, 4));
    const n = dayOfYear(store.date);
    const today = store.date === store.now.date;
    const first = ((n - 1) % 7) + 1;
    return html`<div class="box"><button aria-label="Day before" @click=${() => this._shift(-1)}>‹</button>
        <button aria-expanded=${this._open} aria-label="Shown day: ${formatDate(store.date)}. Choose another" @click=${() => (this._open = !this._open)}>${today ? "Today" : formatDate(store.date)}</button>
        <button aria-label="Day after" @click=${() => this._shift(1)}>›</button></div>
      ${this._open
        ? html`<div class="pop rise" @keydown=${(e: KeyboardEvent) => e.key === "Escape" && (this._open = false)}><div class="row"><strong>${formatDate(store.date)}</strong><span class="spacer"></span><button class="btn" ?disabled=${today} @click=${() => store.setDate(store.now.date)}>Today</button></div>
            <input type="range" aria-label="Week of the year" min=${first} max="365" step="7" .value=${String(n)} @input=${(e: Event) => store.setDate(dateFromDayOfYear(year, Number((e.target as HTMLInputElement).value)))} />
            <div class="months small muted" aria-hidden="true"><span>Jan</span><span>Apr</span><span>Jul</span><span>Oct</span><span>Dec</span></div></div>`
        : nothing}`;
  }
}
define("kl-day-picker", KlDayPicker);

/** Only Solar Keyframes get an icon; a time by itself is a clock time. */
export const sunIcon = (kf: { sun: unknown }, size = 14): TemplateResult | typeof nothing => (kf.sun ? icon(mdiWeatherSunny, size) : nothing);

/** "Sunset + 30 min", or nothing for a Clock Keyframe. */
export function sunLabel(kf: typeof store.kf) {
  return kf.sun ? SUN_EVENT_LABELS[kf.sun.event] + formatOffset(kf.sun.offset_minutes) : "";
}

/** Shown when the Scene is used by more keyframes than this one. */
export function sharedNote(): TemplateResult | typeof nothing {
  const n = store.uses(store.scene.id);
  return n > 1
    ? html`<p class="small muted" style="margin:0">Changes also apply to ${n - 1} other keyframe${n > 2 ? "s" : ""} with this Scene.
        <button class="link" style="padding:0" @click=${() => store.detach()}>Make this one separate</button></p>`
    : nothing;
}

/** Drag helper: calls `move` with the pointer event until release. */
export function drag(e: PointerEvent, move: (e: PointerEvent) => void, end?: () => void) {
  const el = e.currentTarget as Element;
  el.setPointerCapture(e.pointerId);
  const m = (ev: Event) => move(ev as PointerEvent);
  const up = () => {
    el.removeEventListener("pointermove", m);
    el.removeEventListener("pointerup", up);
    el.removeEventListener("pointercancel", up);
    end?.();
  };
  el.addEventListener("pointermove", m);
  el.addEventListener("pointerup", up);
  el.addEventListener("pointercancel", up);
}

const HOLD_MS = 300;
/** A finger holds something to move it; the page must not scroll along. */
let held = false;
/** Scrolling can only be stopped by a listener that was there before the touch began, so views call this once. */
export function keepStillWhileHeld(view: HTMLElement) {
  view.addEventListener("touchmove", (e) => held && e.cancelable && e.preventDefault(), { passive: false });
  // Android opens a menu on a long press, which would end the drag.
  view.addEventListener("contextmenu", (e) => held && e.preventDefault());
}

/**
 * Pick something up and move it. With a mouse: press and drag. With a finger: press and hold first, so that a tap
 * only selects and a swipe scrolls. `begin` runs once, when it is picked up, and returns what to do with the distance
 * moved since then.
 */
export function pickUp(e: PointerEvent, begin: () => (dx: number, dy: number) => void) {
  if (e.button) return;
  const el = e.currentTarget as Element;
  const touch = e.pointerType === "touch";
  let [x0, y0] = [e.clientX, e.clientY];
  let move: ((dx: number, dy: number) => void) | undefined;
  let gone = false;
  let steady = touch;
  const start = () => {
    move = begin();
    if (!touch) return;
    held = true;
    el.classList.add("held");
    // The Home Assistant app turns this into a tap you can feel.
    window.dispatchEvent(new CustomEvent("haptic", { detail: "medium" }));
  };
  const timer = touch ? setTimeout(start, HOLD_MS) : undefined;
  drag(
    e,
    (ev) => {
      if (gone) return;
      const [dx, dy] = [ev.clientX - x0, ev.clientY - y0];
      if (move) {
        // On a phone one pixel is minutes: a finger that only trembles must not move anything.
        if (steady && Math.hypot(dx, dy) < 6) return;
        if (steady) [steady, x0, y0] = [false, ev.clientX, ev.clientY];
        return move(ev.clientX - x0, ev.clientY - y0);
      }
      if (Math.hypot(dx, dy) < (touch ? 8 : 5)) return;
      if (touch) {
        gone = true;
        clearTimeout(timer);
        if (Math.abs(dx) > Math.abs(dy)) store.say("Hold a keyframe, then drag it");
        return;
      }
      [x0, y0] = [ev.clientX, ev.clientY];
      start();
    },
    () => {
      clearTimeout(timer);
      held = false;
      el.classList.remove("held");
    },
  );
}
