/** "Start with a result": pick a room, pick a style, watch the day, done. */
import { css, html, nothing } from "lit";
import { state } from "lit/decorators.js";
import { icon, mdiClose, mdiPlay, mdiStop } from "../icons";
import { sharedStyles } from "../styles";
import { define, formatClock } from "../util";
import { STYLES, dayGradient, groupFromStyle, lightName, store } from "../store";
import { StoreElement } from "../store-element";

interface Room {
  name: string;
  lights: string[];
}

/** Lights without a Light Group, by Home Assistant area. */
function rooms(): Room[] {
  const { areas = {}, devices = {}, entities = {} } = store.hass ?? {};
  const used = new Set(Object.values(store.config.groups).flatMap((g) => g.lights));
  const byArea = new Map<string, string[]>();
  for (const l of store.lights) {
    if (used.has(l.entity_id)) continue;
    const e = entities[l.entity_id];
    const area = e?.area_id ?? devices[e?.device_id ?? ""]?.area_id ?? "";
    byArea.set(area, [...(byArea.get(area) ?? []), l.entity_id]);
  }
  return [...byArea]
    .map(([id, lights]) => ({ name: areas[id]?.name ?? "", lights }))
    .sort((a, b) => Number(!a.name) - Number(!b.name) || a.name.localeCompare(b.name));
}

export class KlSetupPage extends StoreElement {
  @state() private _room = 0;
  @state() private _off = new Set<string>();
  @state() private _style = 0;
  @state() private _minute: number | null = null;

  static override styles = [
    sharedStyles,
    css`
      :host { display: block; width: 100%; max-width: 880px; margin: 0 auto; }
      .card { display: flex; flex-direction: column; gap: 16px; padding: 24px; }
      .narrow.card { padding: 16px; }
      .rooms { display: flex; gap: 8px; flex-wrap: wrap; }
      .opt { min-height: 44px; padding: 0 16px; border-radius: var(--r); border: 0; background: var(--fill); cursor: pointer; }
      .opt:hover, .style:hover { background: var(--fill-2); }
      .opt[aria-pressed="true"], .style[aria-pressed="true"] { background: var(--tint); box-shadow: inset 0 0 0 1.5px var(--kl-primary); }
      .styles { display: grid; gap: 12px; }
      .style { text-align: left; background: var(--fill); border: 0; border-radius: var(--kl-radius); padding: 14px; cursor: pointer; display: flex; flex-direction: column; gap: 8px; }
      .day { position: relative; border-radius: var(--r); overflow: hidden; height: 44px; display: flex; flex-direction: column; }
      .day div { flex: 1; }
      .day i { position: absolute; top: 0; bottom: 0; width: 2px; background: var(--kl-error); }
      .times { position: relative; height: 18px; font-size: 12px; color: var(--kl-text-2); }
      .times span { position: absolute; transform: translateX(-50%); white-space: nowrap; }
      .foot { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
    `,
  ];
  /** The rooms as they were when the page opened; they must not shift while someone is choosing. */
  private _rooms: Room[] = [];
  @state() private _name = "";
  override connectedCallback() {
    super.connectedCallback();
    this._rooms = rooms();
    this._choose(0);
  }
  override disconnectedCallback() {
    super.disconnectedCallback();
    store.stop();
  }
  private _choose(i: number) {
    this._halt();
    const r = this._rooms[i];
    this._room = i;
    this._name = r?.name ?? "";
    // Lights without an area rarely belong together, so those start unticked.
    this._off = new Set(r && !r.name ? r.lights : []);
  }
  private get _lights() {
    return (this._rooms[this._room]?.lights ?? []).filter((l) => !this._off.has(l));
  }
  private get _title() {
    return this._name.trim() || "New Light Group";
  }
  private _halt() {
    store.stop();
    this._minute = null;
  }
  private _play() {
    if (this._minute !== null) return this._halt();
    const g = groupFromStyle(this._title, this._lights, STYLES[this._style]);
    this._minute = 0;
    store.play(g, Object.keys(g.timelines)[0], (m) => (this._minute = m));
  }
  private _done() {
    this._halt();
    store.addGroup(groupFromStyle(this._title, this._lights, STYLES[this._style]));
  }
  protected override render() {
    const lights = this._lights;
    const all = this._rooms;
    const first = !Object.keys(store.config.groups).length;
    if (!all.length)
      return html`<section class="card ${store.narrow ? "narrow" : ""}"><div class="row"><h2 style="flex:1">New Light Group</h2>${first ? nothing : html`<button class="icon-btn" aria-label="Close" @click=${() => store.go("house")}>${icon(mdiClose)}</button>`}</div>
        <p class="muted" style="margin:0">${store.lights.length ? "Every light is in a Light Group already. Remove one from its group first, in that room’s settings." : "Home Assistant has no lights yet. Add them under Settings ▸ Devices & services."}</p></section>`;
    return html`<section class="card ${store.narrow ? "narrow" : ""}">
      <div class="row"><h2 style="flex:1">New Light Group</h2>${first ? nothing : html`<button class="icon-btn" aria-label="Close" @click=${() => store.go("house")}>${icon(mdiClose)}</button>`}</div>
      <div class="stack"><h3>Which room?</h3>
        <div class="rooms">${all.map((r, i) => html`<button class="opt" aria-pressed=${i === this._room} @click=${() => this._choose(i)}>${r.name || "Other lights"} <span class="muted small">${r.lights.length} ${r.lights.length === 1 ? "light" : "lights"}</span></button>`)}</div>
        <label class="field"><span class="label">Name</span><input type="text" autocomplete="off" placeholder="Living room…" .value=${this._name} @input=${(e: Event) => (this._name = (e.target as HTMLInputElement).value)} /></label>
        <div class="row" style="gap:4px 20px">${all[this._room].lights.map((l) => html`<label class="check"><input type="checkbox" .checked=${!this._off.has(l)} @change=${() => { const s = new Set(this._off); s.has(l) ? s.delete(l) : s.add(l); this._off = s; this._halt(); }} />${lightName(l)}${store.lights.find((x) => x.entity_id === l)?.state === "unavailable" ? html` <span class="badge">unavailable</span>` : nothing}</label>`)}</div>
      </div>
      <div class="stack"><h3>How should the day feel?</h3>
        <div class="styles">${STYLES.map((s, i) => {
          if (!lights.length) return nothing;
          const g = groupFromStyle("", lights, s);
          const day = store.evaluate(g, Object.values(g.timelines)[0]);
          return html`<button class="style" aria-pressed=${i === this._style} @click=${() => { this._halt(); this._style = i; }}>
            <span><strong>${s.name}</strong> <span class="muted">${s.text}</span></span>
            <span class="day">${lights.map((l) => html`<div style="background:${dayGradient(day, l)}"></div>`)}${this._minute !== null && i === this._style ? html`<i style="left:${(this._minute / 1440) * 100}%"></i>` : nothing}</span>
            <span class="times">${day.keyframes.map((k, j) => { const [h, m] = k.at.split(":").map(Number); const [h0, m0] = (day.keyframes[j - 1]?.at ?? "-9:00").split(":").map(Number); if (h * 60 + m - h0 * 60 - m0 < 200 && store.narrow) return nothing; return html`<span style="left:${Math.max(5, Math.min(95, ((h * 60 + m) / 1440) * 100))}%">${k.at}</span>`; })}</span>
          </button>`;
        })}${lights.length ? nothing : html`<p class="empty">Pick at least one light.</p>`}</div>
      </div>
      <div class="foot">
        <button class="btn" ?disabled=${!lights.length} @click=${() => this._play()}>${icon(this._minute === null ? mdiPlay : mdiStop, 18)}${this._minute === null ? "Play day on these lights" : `Stop (${formatClock(this._minute)})`}</button>
        <span class="spacer"></span>
        <button class="btn primary" ?disabled=${!lights.length} @click=${() => this._done()}>Use this day</button>
      </div>
      <p class="small muted" style="margin:0">Nothing changes until you save. You can change every time and light first.</p>
    </section>`;
  }
}
define("kl-setup-page", KlSetupPage);
