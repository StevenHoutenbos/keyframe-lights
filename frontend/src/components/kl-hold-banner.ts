import { LitElement, css, html, nothing } from "lit";
import { property, state } from "lit/decorators.js";

import { icon, mdiPause } from "../icons";
import {
  expectedObserved,
  formatAgo,
  formatAt,
  manualChangeStyles,
  requestRelease,
  sourceLine,
} from "../manual-change";
import { sharedStyles } from "../styles";
import type { GroupStatus, LightInfo, ManualChangeRecord } from "../types";
import { define } from "../util";

/** Banner at the top of the Light Group editor while the group, or any of its lights, is on Manual Hold. */
export class KlHoldBanner extends LitElement {
  @property({ attribute: false }) status?: GroupStatus;
  @property({ attribute: false }) groupId = "";
  @property({ attribute: false }) lights: LightInfo[] = [];
  @property({ attribute: false }) timeZone?: string;

  /** Re-render now and then so "4 min ago" stays current. */
  @state() private _now = Date.now();
  private _timer?: number;

  override connectedCallback() {
    super.connectedCallback();
    this._timer = window.setInterval(() => (this._now = Date.now()), 30_000);
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    window.clearInterval(this._timer);
  }

  private _name(entityId: string, rec?: ManualChangeRecord) {
    return rec?.light_name || this.lights.find((l) => l.entity_id === entityId)?.name || entityId;
  }

  private _release(entityId?: string) {
    requestRelease(this, { groupId: this.groupId, entityId });
  }

  private _when(rec: ManualChangeRecord) {
    const ago = formatAgo(rec.at, this._now);
    return html`<span class="when">${formatAt(rec.at, this.timeZone, true)}${ago ? `, ${ago}` : ""}</span>`;
  }

  private _details(rec: ManualChangeRecord) {
    return html`<dl class="details">
      <dt>Source</dt>
      <dd>${sourceLine(this, rec)}</dd>
      <dt>When</dt>
      <dd>${this._when(rec)}</dd>
      <dt>Change</dt>
      <dd>${expectedObserved(rec)}</dd>
    </dl>`;
  }

  protected override render() {
    const hold = this.status?.manual_hold;
    if (!hold) return nothing;
    if (hold.group) {
      const rec = this.status?.hold_cause ?? null;
      return html`<section class="banner" role="status" aria-label="Manual Hold">
        <div class="head">
          ${icon(mdiPause, 20)}
          <div class="title">
            <h3>Manual Hold</h3>
            <span class="muted small">The Timeline is not driving this Light Group.</span>
          </div>
          <span class="spacer"></span>
          <button class="btn release" @click=${() => this._release()} title="Hand every light back to the Timeline">Release</button>
        </div>
        ${rec
          ? html`<p class="summary">${rec.summary || `${this._name(rec.entity_id, rec)} was changed.`}</p>
              ${this._details(rec)}`
          : html`<p class="summary muted">Caused by a Manual Change.</p>`}
        <p class="muted small foot">Also ends at the next Dimmer Reset or any adjustment of the Group Light.</p>
      </section>`;
    }
    const held = hold.lights ?? [];
    if (!held.length) return nothing;
    const causes = this.status?.held_light_causes ?? {};
    return html`<section class="banner" role="status" aria-label="Manual Hold">
      <div class="head">
        ${icon(mdiPause, 20)}
        <div class="title">
          <h3>Manual Hold · ${held.length} light${held.length === 1 ? "" : "s"}</h3>
          <span class="muted small">The Timeline is not driving ${held.length === 1 ? "this light" : "these lights"}.</span>
        </div>
      </div>
      <ul class="held" role="list">
        ${held.map((id) => {
          const rec = causes[id];
          return html`<li>
            <div class="row light-head">
              <h4>${this._name(id, rec)}</h4>
              <span class="spacer"></span>
              <button class="btn release" @click=${() => this._release(id)} title="Hand this light back to the Timeline">Release</button>
            </div>
            ${rec
              ? html`${rec.summary ? html`<p class="summary">${rec.summary}</p>` : nothing}${this._details(rec)}`
              : html`<p class="summary muted">Caused by a Manual Change.</p>`}
          </li>`;
        })}
      </ul>
      <p class="muted small foot">Also ends at the next Dimmer Reset or any adjustment of the Group Light.</p>
    </section>`;
  }

  static override styles = [
    sharedStyles,
    manualChangeStyles,
    css`
      :host {
        display: block;
      }
      .banner {
        border-radius: var(--kl-radius);
        border: 1px solid color-mix(in srgb, var(--kl-warning) 45%, transparent);
        background: color-mix(in srgb, var(--kl-warning) 9%, var(--kl-card));
        padding: 14px 16px;
        margin-bottom: 12px;
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .head {
        display: flex;
        align-items: flex-start;
        gap: 10px;
      }
      .head > .icon {
        color: var(--kl-warning);
        margin-top: 1px;
      }
      .title {
        display: flex;
        flex-direction: column;
        min-width: 0;
      }
      .release {
        background: var(--kl-card);
        flex: none;
      }
      p {
        margin: 0;
      }
      .summary {
        font-size: 14px;
      }
      .details {
        display: grid;
        grid-template-columns: auto minmax(0, 1fr);
        gap: 6px 14px;
        margin: 0;
        font-size: 13px;
        align-items: center;
      }
      dt {
        color: var(--kl-text-2);
        font-size: 12px;
      }
      dd {
        margin: 0;
        min-width: 0;
      }
      .held {
        list-style: none;
        margin: 0;
        padding: 0;
        display: flex;
        flex-direction: column;
      }
      .held li {
        display: flex;
        flex-direction: column;
        gap: 8px;
        padding: 10px 0;
        border-top: 1px solid color-mix(in srgb, var(--kl-warning) 30%, transparent);
      }
      .held li:first-child {
        border-top: none;
        padding-top: 0;
      }
      .light-head {
        flex-wrap: nowrap;
      }
      .light-head h4 {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      @media (max-width: 480px) {
        .details {
          gap: 8px 10px;
          align-items: start;
        }
        dt {
          padding-top: 1px;
        }
      }
    `,
  ];
}

define("kl-hold-banner", KlHoldBanner);
