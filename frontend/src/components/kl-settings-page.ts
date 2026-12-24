/** settings of one Light Group: question on the left, answer on the right. */
import { css, html, nothing, type TemplateResult } from "lit";
import { state } from "lit/decorators.js";
import { icon, mdiClose, mdiDelete, mdiPlus } from "../icons";
import { sharedStyles } from "../styles";
import type { HoldPolicy } from "../types";
import { define, HOLD_POLICY_LABELS, cssRgb, previewRgb } from "../util";
import "./kl-timelines";
import { lightName, store } from "../store";
import { StoreElement } from "../store-element";

const HOLD: Record<HoldPolicy, string> = {
  enforce: "Change it back",
  hold_light: "Leave that light alone",
  hold_group: "Leave the whole group alone",
};
const RELEASE = [0, 30, 60, 120, 240, 480];
const duration = (m: number) => (m === 0 ? "Only when I release it" : m < 60 ? `After ${m} minutes` : m % 60 ? `After ${m} minutes` : `After ${m / 60} ${m === 60 ? "hour" : "hours"}`);

/** Share of the Scene's brightness left at `x` below neutral (0-1): the points of the Dimmer Response joined by lines. */
function share(points: [number, number][] | undefined, x: number): number {
  if (x >= 1) return 0;
  if (!points?.length) return 1 - x;
  const i = points.findIndex((p) => p[0] >= x);
  if (i < 0) return points[points.length - 1][1];
  const [b, a] = [points[i], points[i - 1]];
  return !a || b[0] === a[0] ? b[1] : a[1] + ((x - a[0]) / (b[0] - a[0])) * (b[1] - a[1]);
}

export class KlSettingsPage extends StoreElement {
  @state() private _dim = 100;
  @state() private _adding = false;
  @state() private _sure = false;

  static override styles = [
    sharedStyles,
    css`
      :host { display: block; max-width: 960px; width: 100%; margin: 0 auto; }
      section { display: grid; grid-template-columns: 260px minmax(0, 1fr); gap: 8px 40px; padding: 24px 0; border-top: 1px solid var(--kl-divider); }
      section:first-of-type { border-top: 0; padding-top: 8px; }
      .narrow section { grid-template-columns: minmax(0, 1fr); gap: 12px; padding: 20px 0; }
      .q p { margin: 4px 0 0; }
      .a { display: flex; flex-direction: column; gap: 12px; min-width: 0; align-items: stretch; }
      ul { list-style: none; margin: 0; padding: 0; }
      li { display: flex; align-items: center; gap: 12px; min-height: 48px; border-bottom: 1px solid var(--kl-divider); }
      li:last-child { border-bottom: 0; }
      li .n { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .choice { display: flex; align-items: center; gap: 12px; min-height: 48px; padding: 0 14px; background: var(--fill); border-radius: var(--r); cursor: pointer; }
      .choice:hover { background: var(--fill-2); }
      .choice:has(input:checked) { background: var(--tint); box-shadow: inset 0 0 0 1.5px var(--kl-primary); }
      .choice .n { flex: 1; }
      .stack { gap: 8px; }
      .dim { display: grid; grid-template-columns: minmax(80px, 160px) minmax(0, 1fr) 44px; gap: 4px 12px; align-items: center; }
      .dim .res { position: relative; height: 36px; border-radius: var(--r); overflow: hidden; background: var(--fill); }
      .dim .res div { position: absolute; inset: 0 auto 0 0; background: #ffb978; }
      .dim .res input { position: absolute; inset: 0; margin: 0; width: 100%; height: 100%; opacity: 0; }
      .dim .res i { position: absolute; top: 8px; bottom: 8px; width: 4px; margin-left: 4px; border-radius: 2px; background: #1b1206; box-shadow: 0 0 0 1px rgb(255 255 255 / 0.5); }
      .dim .res:focus-within { outline: 2px solid var(--kl-primary); outline-offset: 2px; }
      .dim .v { text-align: right; font-variant-numeric: tabular-nums; }
      .dots { display: flex; flex: none; }
      .dots .swatch + .swatch { margin-left: -8px; }
      li input[type="text"] { background: transparent; padding: 0 8px; margin-left: -8px; text-overflow: ellipsis; }
      li input[type="text"]:hover { background: var(--fill); }
      .chg { align-items: flex-start; padding: 12px 0; }
      .chg time { width: 88px; flex: none; color: var(--kl-text-2); }
      .narrow .chg { flex-direction: column; gap: 2px; }
    `,
  ];

  private _section(q: string, help: string | typeof nothing, a: TemplateResult) {
    return html`<section><div class="q"><h3>${q}</h3>${help === nothing ? nothing : html`<p class="small muted">${help}</p>`}</div><div class="a">${a}</div></section>`;
  }

  private _lights() {
    const g = store.group;
    const owner = (id: string) => Object.values(store.config.groups).find((o) => o.id !== g.id && o.lights.includes(id));
    const rest = store.lights.filter((l) => !g.lights.includes(l.entity_id) && !owner(l.entity_id));
    const taken = store.lights.filter((l) => owner(l.entity_id)).length;
    const missing = (id: string) => {
      const l = store.lights.find((x) => x.entity_id === id);
      return !l ? "not found" : l.state === "unavailable" ? "unavailable" : "";
    };
    return html`<ul>${g.lights.map((id) => html`<li><span class="n">${lightName(id)}</span>${missing(id) ? html`<span class="badge">${missing(id)}</span>` : nothing}
          <button class="icon-btn" title="Remove" ?disabled=${g.lights.length < 2} aria-label="Remove ${lightName(id)}" @click=${() => store.edit((d) => (d.lights = d.lights.filter((l) => l !== id)))}>${icon(mdiClose, 18)}</button></li>`)}</ul>
      ${this._adding
        ? html`<ul>${rest.map((l) => html`<li><span class="n">${l.name}</span><button class="btn" aria-label="Add ${l.name}" @click=${() => store.edit((d) => d.lights.push(l.entity_id))}>Add</button></li>`)}</ul>
            <span class="small muted">${rest.length ? "" : "Every light has a group already. "}${taken ? `${taken} lights are in other groups; remove them there first.` : ""}</span>
            <div><button class="btn" @click=${() => (this._adding = false)}>Done</button></div>`
        : html`<div><button class="btn" @click=${() => (this._adding = true)}>${icon(mdiPlus, 18)}Add lights</button></div>`}`;
  }
  private _hold() {
    const g = store.group;
    const custom = !RELEASE.includes(g.hold_release_minutes);
    return html`<div class="stack" role="radiogroup" aria-label="When a light is changed elsewhere">${(["hold_light", "hold_group", "enforce"] as HoldPolicy[]).map((p) => html`<label class="choice"><input type="radio" name="hold" .checked=${g.hold_policy === p} @change=${() => store.edit((d) => (d.hold_policy = p))} /><span class="n">${HOLD[p]}</span><span class="small muted">${HOLD_POLICY_LABELS[p].label}</span></label>`)}</div>
      ${g.hold_policy === "enforce"
        ? nothing
        : html`<label class="field"><span class="label">Then go back to the Timeline</span>
            <select @change=${(e: Event) => store.edit((d) => (d.hold_release_minutes = Number((e.target as HTMLSelectElement).value)))}>
              ${[...RELEASE, ...(custom ? [g.hold_release_minutes] : [])].sort((a, b) => (a || 9999) - (b || 9999)).map((m) => html`<option value=${m} .selected=${m === g.hold_release_minutes}>${duration(m)}</option>`)}
            </select>
            <span class="small muted">Adjusting the group itself, for example with its wall switch, always goes back right away.</span></label>`}`;
  }
  private _scenes() {
    const g = store.group;
    return html`<ul>${Object.values(g.scenes).map((s) => {
      const n = store.uses(s.id);
      return html`<li><span class="dots" aria-hidden="true">${g.lights.slice(0, 5).map((id) => {
          const rgb = previewRgb(store.look(id, s));
          return html`<span class="swatch ${rgb ? "" : "off"}" style=${rgb ? `background:${cssRgb(rgb)}` : ""}></span>`;
        })}</span>
        <input class="n" type="text" aria-label="Scene name" .value=${s.name} @change=${(e: Event) => store.edit((d) => (d.scenes[s.id].name = (e.target as HTMLInputElement).value.trim() || "Scene"))} />
        ${n
          ? html`<span class="small muted" style="white-space:nowrap">${n} ${n === 1 ? "keyframe" : "keyframes"}</span>`
          : html`<button class="btn" aria-label="Delete ${s.name}" @click=${() => store.edit((d) => void delete d.scenes[s.id])}>Delete</button>`}</li>`;
    })}</ul>`;
  }
  /** Where a light goes out while dimming, stored as a Dimmer Response of two points. */
  private _out(id: string) {
    const p = store.group.dimmer_responses[id]?.find(([, y]) => y <= 0);
    return p ? Math.min(99, Math.max(0, Math.round((1 - p[0]) * 100))) : 0;
  }
  private _dimmer() {
    const g = store.group;
    const d = this._dim;
    return html`<div class="dim">
        <span>Try the dimmer</span><input class="try" type="range" min="0" max="100" aria-label="Try the dimmer" .value=${String(d)} @input=${(e: Event) => (this._dim = Number((e.target as HTMLInputElement).value))} /><span class="v">${d}%</span>
        ${g.lights.map((id) => {
          const out = this._out(id);
          const v = Math.round(share(g.dimmer_responses[id], 1 - d / 100) * 100);
          return html`<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${lightName(id)}</span>
            <div class="res" title="Drag the line: ${lightName(id)} goes out at ${out}%"><div style="width:${v}%"></div><i style="left:${out}%"></i>
              <input type="range" min="0" max="90" step="5" style="width:90%" aria-label="${lightName(id)} goes out at" aria-valuetext="${out}%" .value=${String(out)}
                @input=${(e: Event) => { const x = Number((e.target as HTMLInputElement).value); store.edit((c) => { if (x) c.dimmer_responses[id] = [[0, 1], [1 - x / 100, 0]]; else delete c.dimmer_responses[id]; }); }} /></div>
            <span class="v">${v ? `${v}%` : "Off"}</span>`;
        })}
      </div>
      <div class="field"><span class="label">Dimming up past the Scene's brightness (Boost)</span>
        <div class="segmented" role="group" aria-label="Boost colour">${([["timeline", "Keep the colour"], ["neutral_white", "Turn neutral white"]] as const).map(([k, t]) => html`<button aria-pressed=${g.boost_color === k} @click=${() => store.edit((c) => (c.boost_color = k))}>${t}</button>`)}</div></div>`;
  }
  private _changes() {
    const list = store.status[store.groupId]?.manual_changes ?? [];
    if (!list.length) return html`<p class="muted" style="margin:0">None since Home Assistant started.</p>`;
    const when = (iso: string) => new Intl.DateTimeFormat("en-GB", { weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: store.location.time_zone }).format(new Date(iso));
    return html`<ul>${list.map((c) => html`<li class="chg"><time>${when(c.at)}</time><span>${c.summary}</span></li>`)}</ul>`;
  }

  protected override render() {
    const g = store.group;
    return html`<div class=${store.narrow ? "narrow" : ""}>
      ${this._section("Name", nothing, html`<input type="text" aria-label="Name" .value=${g.name} @change=${(e: Event) => store.edit((d) => (d.name = (e.target as HTMLInputElement).value.trim() || d.name))} />`)}
      ${this._section("Lights", "A light belongs to one Light Group.", this._lights())}
      ${this._section("When a light is changed elsewhere", "By another app, an automation or its own switch.", this._hold())}
      ${this._section("Timelines", "Each day of the week follows one of them.", html`<kl-timelines></kl-timelines>`)}
      ${this._section("Scenes", "Looks you can use at any keyframe of this group.", this._scenes())}
      ${this._section("Dimming", "Drag a light's line to make it go out before the others.", this._dimmer())}
      ${this._section("Recent Manual Changes", "What changed a light, newest first.", this._changes())}
      ${this._section("Advanced", nothing, html`<label class="field"><span class="label">Seconds between updates while the light changes</span><input type="number" min="5" max="600" style="max-width:120px" .value=${String(g.update_interval_s)} @change=${(e: Event) => store.edit((d) => (d.update_interval_s = Math.max(5, Math.min(600, Number((e.target as HTMLInputElement).value) || 30))))} /></label>`)}
      ${this._section("Delete", "Removes its Scenes, Timelines and Group Light. The lights stay as they are.", this._sure
        ? html`<div class="row"><button class="btn danger primary" @click=${() => store.removeGroup()}>Delete ${g.name}</button><button class="btn" @click=${() => (this._sure = false)}>Keep it</button></div>`
        : html`<div><button class="btn danger" @click=${() => (this._sure = true)}>${icon(mdiDelete, 18)}Delete Light Group</button></div>`)}
    </div>`;
  }
}
define("kl-settings-page", KlSettingsPage);
