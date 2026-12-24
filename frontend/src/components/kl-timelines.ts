/** which Timeline runs on which weekday. Used in the room editor and on the settings page. */
import { css, html, nothing } from "lit";
import { icon, mdiDelete, mdiPlus } from "../icons";
import { sharedStyles } from "../styles";
import type { Timeline } from "../types";
import { define, WEEKDAYS_LONG, WEEKDAYS_SHORT } from "../util";
import { store } from "../store";
import { StoreElement } from "../store-element";

/** "Every day", "Mo-Fr", "Sa, Su" or "No days". */
export function daysLabel(t: Timeline): string {
  const d = [...t.weekdays].sort((a, b) => a - b);
  if (!d.length) return "No days";
  if (d.length === 7) return "Every day";
  const run = d.length > 2 && d[d.length - 1] - d[0] === d.length - 1;
  return run ? `${WEEKDAYS_SHORT[d[0]]}–${WEEKDAYS_SHORT[d[d.length - 1]]}` : d.map((i) => WEEKDAYS_SHORT[i]).join(", ");
}

export class KlTimelines extends StoreElement {
  static override styles = [
    sharedStyles,
    css`
      :host { display: flex; flex-direction: column; gap: 12px; min-width: 0; }
      .tl { display: flex; align-items: center; gap: 8px; }
      .tl input { flex: 1; background: transparent; padding: 0 8px; margin-left: -8px; text-overflow: ellipsis; }
      .tl input:hover { background: var(--fill); }
      .week { display: flex; gap: 4px; }
      .d { width: 44px; height: 40px; border: 0; background: var(--fill); border-radius: var(--r); cursor: pointer; padding: 0; color: var(--kl-text-2); }
      .d:hover { background: var(--fill-2); }
      .d[aria-pressed="true"] { background: var(--accent); color: #fff; font-weight: 500; }
      .off .d[aria-pressed="true"] { background: var(--fill-2); color: var(--kl-text); }
      .narrow .tl { flex-wrap: wrap; }
      .narrow .week { order: 3; width: 100%; }
      .narrow .d { flex: 1; width: auto; height: 44px; }
      .list { display: flex; flex-direction: column; gap: 12px; }
      .foot { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
      .foot label { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 8px; max-width: 100%; }
      .foot select { width: auto; max-width: 100%; }
    `,
  ];
  protected override render() {
    const g = store.group;
    const all = Object.values(g.timelines);
    const fixed = store.selectedOf(g.id) ?? "";
    return html`<div class="list ${store.narrow ? "narrow" : ""} ${fixed ? "off" : ""}">${all.map((t) => html`<div class="tl">
          <input type="text" aria-label="Timeline name" .value=${t.name} @change=${(e: Event) => store.edit((d) => (d.timelines[t.id].name = (e.target as HTMLInputElement).value.trim() || "Timeline"))} />
          <div class="week" role="group" aria-label="Days of ${t.name}">${WEEKDAYS_SHORT.map((d, i) => html`<button class="d" aria-pressed=${t.weekdays.includes(i)} aria-label=${WEEKDAYS_LONG[i]} @click=${() => store.assignDay(t.id, i)}>${d}</button>`)}</div>
          ${all.length > 1 ? html`<button class="icon-btn" aria-label="Delete ${t.name}" @click=${() => store.removeTimeline(t.id)}>${icon(mdiDelete, 18)}</button>` : nothing}</div>`)}</div>
      ${all.length > 1 && !fixed && all.some((t) => !t.weekdays.length) ? html`<span class="small muted">Tap a day to give it to a Timeline. One without days only runs when it is selected.</span>` : nothing}
      <div class="foot"><button class="btn" @click=${() => store.addTimeline()}>${icon(mdiPlus, 18)}Add Timeline</button>
        ${all.length > 1
          ? html`<label><span class="muted">Active Timeline</span><select @change=${(e: Event) => store.select((e.target as HTMLSelectElement).value || null)}>
              <option value="" .selected=${!fixed}>Automatic, by weekday</option>${all.map((t) => html`<option value=${t.id} .selected=${fixed === t.id} ?disabled=${!store.saved.groups[g.id]?.timelines[t.id]}>Always ${t.name}${store.saved.groups[g.id]?.timelines[t.id] ? "" : " (save first)"}</option>`)}</select></label>`
          : nothing}</div>`;
  }
}
define("kl-timelines", KlTimelines);
