import { LitElement, css, html, nothing } from "lit";
import { property, state } from "lit/decorators.js";

import { sharedStyles } from "../styles";
import { requestSelectTimeline, selectedId, selectionNote, switcherOptions, timelineLabel } from "../timeline-selection";
import type { Config, GroupStatus, LightGroup } from "../types";
import { define, nowInZone, weekdayOf } from "../util";

/**
 * Picks the Light Group's Active Timeline: Automatic (the weekday assignment) or one of its
 * Timelines, which stays selected until Automatic is chosen again.
 */
export class KlTimelineSwitcher extends LitElement {
  @property({ attribute: false }) group!: LightGroup;
  @property({ attribute: false }) savedConfig?: Config;
  @property({ attribute: false }) status?: GroupStatus;
  @property({ attribute: false }) timeZone?: string;

  /** Also switch a Light Group that is off on with the next selection. */
  @state() private _turnOn = false;

  private _select(timelineId: string | null) {
    if (timelineId === selectedId(this.status)) return;
    requestSelectTimeline(this, {
      groupId: this.group.id,
      timelineId,
      turnOn: this._turnOn && !!this.status && !this.status.is_on,
    });
  }

  protected override render() {
    const status = this.status;
    const saved = this.savedConfig?.groups[this.group.id]?.timelines;
    const options = switcherOptions(this.group, saved);
    const current = selectedId(status);
    const note = selectionNote(this.group, status, weekdayOf(nowInZone(this.timeZone).date));
    const active = status?.active_timeline_id ? this.group.timelines[status.active_timeline_id] : undefined;
    return html`<section class="card switcher" aria-label="Active Timeline">
      <div class="head">
        <h3>Active Timeline</h3>
        ${active ? html`<span class="muted small">Now: ${timelineLabel(active)}</span>` : nothing}
      </div>
      <div class="chips" role="radiogroup" aria-label="Active Timeline">
        ${options.map((o) => {
          const disabled = !status || !o.saved;
          return html`<button
            class="chip"
            role="radio"
            aria-checked=${o.id === current}
            ?disabled=${disabled}
            title=${!o.saved ? "Save the Light Group first: this Timeline is not saved yet" : ""}
            @click=${() => this._select(o.id)}
          >
            ${o.label}
          </button>`;
        })}
      </div>
      ${note
        ? html`<div class="note" role="status">
            <span class="badge warn">Selected</span>
            <span class="text">${note}</span>
            <span class="spacer"></span>
            <button class="btn" @click=${() => this._select(null)}>Back to Automatic</button>
          </div>`
        : html`<p class="muted small hint">Automatic follows the weekday assignment. A selected Timeline stays until you choose Automatic.</p>`}
      ${status && !status.is_on
        ? html`<label class="turn-on small">
            <input type="checkbox" .checked=${this._turnOn} @change=${(e: Event) => (this._turnOn = (e.target as HTMLInputElement).checked)} />
            Also switch the Light Group on when selecting
          </label>`
        : nothing}
    </section>`;
  }

  static override styles = [
    sharedStyles,
    css`
      :host {
        display: block;
      }
      .switcher {
        margin-bottom: 12px;
      }
      .head {
        display: flex;
        align-items: baseline;
        gap: 12px;
        margin-bottom: 8px;
      }
      .head h3 {
        margin: 0;
      }
      .chips {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
      }
      .chip {
        padding: 8px 14px;
        border-radius: 10px;
        border: 1px solid var(--kl-divider);
        background: transparent;
        color: inherit;
        cursor: pointer;
      }
      .chip[aria-checked="true"] {
        border-color: var(--kl-primary);
        background: color-mix(in srgb, var(--kl-primary) 12%, transparent);
      }
      .chip:disabled {
        opacity: 0.5;
        cursor: default;
      }
      .note {
        display: flex;
        align-items: center;
        gap: 10px;
        flex-wrap: wrap;
        margin-top: 12px;
      }
      .hint,
      .turn-on {
        margin: 12px 0 0;
      }
      .turn-on {
        display: flex;
        align-items: center;
        gap: 8px;
      }
    `,
  ];
}

define("kl-timeline-switcher", KlTimelineSwitcher);
