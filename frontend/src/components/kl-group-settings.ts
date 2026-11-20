import { LitElement, css, html, nothing } from "lit";
import { property, state } from "lit/decorators.js";

import { icon, mdiAlert, mdiAlertCircle, mdiDelete } from "../icons";
import { expectedObserved, formatAt, manualChangeStyles, sourceLine } from "../manual-change";
import { sharedStyles } from "../styles";
import type { Capabilities, Config, GroupStatus, HoldPolicy, LightGroup, LightInfo, ValidationIssue } from "../types";
import {
  HOLD_POLICY_LABELS,
  HOLD_RELEASE_MAX_MINUTES,
  HOLD_RELEASE_MIN_MINUTES,
  define,
  fire,
  isError,
  parseHoldMinutes,
  produce,
} from "../util";

function capabilityLabel(c: Capabilities): string {
  const parts = [];
  if (c.brightness) parts.push("brightness");
  if (c.color_temp) parts.push(`white ${c.min_kelvin ?? "?"}–${c.max_kelvin ?? "?"} K`);
  if (c.color) parts.push("colour");
  return parts.length ? parts.join(" · ") : "on/off only";
}

/** Name, member lights, Hold Policy and advanced options of a Light Group. */
export class KlGroupSettings extends LitElement {
  @property({ attribute: false }) group!: LightGroup;
  @property({ attribute: false }) savedConfig?: Config;
  @property({ attribute: false }) lights: LightInfo[] = [];
  @property({ attribute: false }) issues: ValidationIssue[] = [];
  @property({ attribute: false }) status?: GroupStatus;
  @property({ attribute: false }) timeZone?: string;
  @property({ type: Boolean }) isNew = false;

  @state() private _filter = "";
  /** What is typed in the release-minutes field while it is not a valid value (null = show the saved one). */
  @state() private _holdDraft: string | null = null;

  private _change(fn: (g: LightGroup) => void) {
    fire(this, "group-changed", produce(this.group, fn));
  }

  private _toggleLight(entityId: string, on: boolean) {
    this._change((g) => {
      if (on && !g.lights.includes(entityId)) g.lights.push(entityId);
      if (!on) g.lights = g.lights.filter((id) => id !== entityId);
    });
  }

  protected override render() {
    const g = this.group;
    const filter = this._filter.trim().toLowerCase();
    const known = new Set(this.lights.map((l) => l.entity_id));
    const missing = g.lights.filter((id) => !known.has(id));
    const shown = this.lights
      .filter((l) => !filter || l.name.toLowerCase().includes(filter) || l.entity_id.includes(filter))
      .sort((a, b) => {
        const am = g.lights.includes(a.entity_id) ? 0 : 1;
        const bm = g.lights.includes(b.entity_id) ? 0 : 1;
        return am - bm || a.name.localeCompare(b.name);
      });
    const nameInvalid = !g.name.trim();
    return html`
      <div class="layout">
        <section class="card stack">
          <h3>Light Group</h3>
          <label class="field">
            <span class="label">Name</span>
            <input
              type="text"
              .value=${g.name}
              aria-invalid=${nameInvalid}
              @input=${(e: Event) => this._change((d) => (d.name = (e.target as HTMLInputElement).value))}
            />
            ${nameInvalid ? html`<span class="small err">A name is required.</span>` : nothing}
          </label>
          ${this.issues.length
            ? html`<div class="stack-s">
                ${this.issues.map(
                  (i) => html`<div class="issue ${isError(i) ? "error" : "warning"}">
                    ${icon(isError(i) ? mdiAlertCircle : mdiAlert, 18)}<span>${i.message}</span>
                  </div>`,
                )}
              </div>`
            : nothing}
        </section>

        <section class="card stack lights">
          <div class="row">
            <h3>Lights</h3>
            <span class="badge">${g.lights.length} selected</span>
          </div>
          <p class="muted small">A light belongs to at most one Light Group; lights already in another group can’t be picked.</p>
          <input
            type="text"
            placeholder="Filter lights"
            aria-label="Filter lights"
            .value=${this._filter}
            @input=${(e: Event) => (this._filter = (e.target as HTMLInputElement).value)}
          />
          <ul class="light-list" role="list">
            ${missing.map(
              (id) => html`<li>
                <label class="light">
                  <input type="checkbox" checked @change=${() => this._toggleLight(id, false)} />
                  <span class="text">
                    <span>${id}</span>
                    <span class="small err">Not found in Home Assistant</span>
                  </span>
                </label>
              </li>`,
            )}
            ${shown.map((l) => {
              const member = g.lights.includes(l.entity_id);
              const otherId = l.group_id && l.group_id !== g.id ? l.group_id : null;
              const other = otherId ? this.savedConfig?.groups[otherId]?.name ?? "another Light Group" : null;
              const disabled = !!other && !member;
              return html`<li>
                <label class="light ${disabled ? "disabled" : ""}">
                  <input
                    type="checkbox"
                    .checked=${member}
                    ?disabled=${disabled}
                    @change=${(e: Event) => this._toggleLight(l.entity_id, (e.target as HTMLInputElement).checked)}
                  />
                  <span class="text">
                    <span class="row nm">
                      <span class="ellipsis">${l.name}</span>
                      ${l.state === "unavailable"
                        ? html`<span class="badge">unavailable</span>`
                        : html`<span class="badge ${l.state === "on" ? "on" : ""}">${l.state}</span>`}
                    </span>
                    <span class="small muted ellipsis">${l.entity_id} · ${capabilityLabel(l.capabilities)}</span>
                    ${other ? html`<span class="small muted">In ${other}</span>` : nothing}
                  </span>
                </label>
              </li>`;
            })}
            ${!shown.length && !missing.length ? html`<li class="empty">No lights match.</li>` : nothing}
          </ul>
        </section>

        <section class="card stack">
          <h3 id="hold-h">Hold Policy</h3>
          <p class="muted small">What happens after a Manual Change — a light changed by something other than Keyframe Lights.</p>
          <div role="radiogroup" aria-labelledby="hold-h" class="stack-s">
            ${(Object.keys(HOLD_POLICY_LABELS) as HoldPolicy[]).map(
              (p) => html`<label class="check">
                <input
                  type="radio"
                  name="hold"
                  .checked=${g.hold_policy === p}
                  @change=${() => this._change((d) => (d.hold_policy = p))}
                />
                <span class="text">
                  <span>${HOLD_POLICY_LABELS[p].label}</span>
                  <span class="small muted">${HOLD_POLICY_LABELS[p].help}</span>
                </span>
              </label>`,
            )}
          </div>
          ${this._renderHoldRelease()}
          <p class="muted small">Manual Hold ends at the next Dimmer Reset, any adjustment of the Group Light, or the release time above.</p>

          <details>
            <summary>Advanced</summary>
            <div class="stack advanced">
              <label class="field">
                <span class="label">Update interval (seconds)</span>
                <input
                  type="number"
                  min="5"
                  max="600"
                  step="1"
                  .value=${String(g.update_interval_s)}
                  @change=${(e: Event) => {
                    const v = Math.round(Number((e.target as HTMLInputElement).value));
                    this._change((d) => (d.update_interval_s = Number.isFinite(v) ? Math.min(600, Math.max(5, v)) : 30));
                  }}
                />
                <span class="small muted">How often the Timeline sends updated values to the lights during a Blend. Default 30 s.</span>
              </label>
            </div>
          </details>
        </section>

        ${this.isNew ? nothing : this._renderManualChanges()}

        ${this.isNew
          ? nothing
          : html`<section class="card stack danger-zone">
              <h3>Delete Light Group</h3>
              <p class="muted small">Removes its Scenes, Timelines and Group Light. The lights themselves are not changed.</p>
              <div><button class="btn danger" @click=${() => fire(this, "delete-group")}>${icon(mdiDelete, 18)} Delete Light Group</button></div>
            </section>`}
      </div>
    `;
  }

  /** The release time of a Manual Hold (#62). What is typed is only saved once it is valid. */
  private _renderHoldRelease() {
    const enforce = this.group.hold_policy === "enforce";
    const draft = this._holdDraft ?? String(this.group.hold_release_minutes);
    const invalid = this._holdDraft !== null && parseHoldMinutes(this._holdDraft) === null;
    return html`<label class="field hold-release ${enforce ? "dimmed" : ""}">
      <span class="label">Back to the Timeline after (minutes)</span>
      <input
        type="number"
        inputmode="numeric"
        min=${HOLD_RELEASE_MIN_MINUTES}
        max=${HOLD_RELEASE_MAX_MINUTES}
        step="1"
        .value=${draft}
        ?disabled=${enforce}
        aria-invalid=${invalid ? "true" : "false"}
        aria-describedby="hold-release-help hold-release-error"
        @input=${(e: Event) => this._setHoldRelease((e.target as HTMLInputElement).value)}
      />
      ${invalid
        ? html`<span id="hold-release-error" class="small err">Enter a whole number from 0 to ${HOLD_RELEASE_MAX_MINUTES}. 0 means never.</span>`
        : nothing}
      <span id="hold-release-help" class="small muted">
        ${enforce
          ? "Not used under Enforce: a changed light goes straight back to the Timeline."
          : "0 means never. Otherwise the Manual Hold ends by itself this long after it started, and again after each change to the held light (it is still being adjusted)."}
      </span>
    </label>`;
  }

  private _setHoldRelease(raw: string) {
    const minutes = parseHoldMinutes(raw);
    this._holdDraft = minutes === null ? raw : null;
    // The editor blocks Save while this is invalid.
    fire(this, "hold-release-invalid", minutes === null);
    if (minutes !== null) this._change((d) => (d.hold_release_minutes = minutes));
  }

  private _renderManualChanges() {
    // Older backends don't record Manual Changes: leave the section out.
    if (!this.status?.manual_changes) return nothing;
    const changes = this.status.manual_changes;
    return html`<section class="card recent">
      <details>
        <summary>
          <h3>Recent Manual Changes</h3>
          <span class="badge">${changes.length}</span>
        </summary>
        <p class="muted small intro">
          The last Manual Changes to this Light Group’s lights, newest first, whatever the Hold Policy did with them.
        </p>
        ${changes.length
          ? html`<ul class="changes" role="list">
              ${changes.map(
                (c) => html`<li>
                  <div class="row change-head">
                    <span class="time">${formatAt(c.at, this.timeZone, true)}</span>
                    <span class="lname">${c.light_name || c.entity_id}</span>
                    <span class="spacer"></span>
                    <span class="badge ${c.policy === "enforce" ? "" : "warn"}">${HOLD_POLICY_LABELS[c.policy as HoldPolicy]?.label ?? c.policy}</span>
                  </div>
                  <div class="small">${sourceLine(this, c, 16)}</div>
                  <div class="small">${expectedObserved(c, false)}</div>
                </li>`,
              )}
            </ul>`
          : html`<p class="muted small none">No Manual Changes recorded since Home Assistant started.</p>`}
      </details>
    </section>`;
  }

  static override styles = [
    sharedStyles,
    manualChangeStyles,
    css`
      .recent {
        padding: 0;
      }
      .recent summary {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 16px;
        cursor: pointer;
        color: inherit;
        list-style: none;
      }
      .recent summary::-webkit-details-marker {
        display: none;
      }
      .recent summary::before {
        content: "";
        width: 0;
        height: 0;
        border-left: 5px solid var(--kl-text-2);
        border-top: 4px solid transparent;
        border-bottom: 4px solid transparent;
        transition: transform 0.15s;
      }
      .recent details[open] summary::before {
        transform: rotate(90deg);
      }
      .recent .intro,
      .recent .none {
        padding: 0 16px 12px;
      }
      .changes {
        list-style: none;
        margin: 0;
        padding: 0 16px 8px;
      }
      .changes li {
        display: flex;
        flex-direction: column;
        gap: 4px;
        padding: 10px 0;
        border-top: 1px solid var(--kl-divider);
      }
      .change-head {
        flex-wrap: nowrap;
        gap: 10px;
      }
      .change-head .time {
        font-variant-numeric: tabular-nums;
        color: var(--kl-text-2);
        white-space: nowrap;
      }
      .change-head .lname {
        font-weight: 500;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        min-width: 0;
      }
      .layout {
        display: grid;
        grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
        gap: 16px;
        align-items: start;
      }
      .lights {
        grid-row: span 4;
      }
      @media (max-width: 760px) {
        .layout {
          grid-template-columns: minmax(0, 1fr);
        }
        .lights {
          grid-row: auto;
        }
      }
      .stack-s {
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      p {
        margin: 0;
      }
      .err {
        color: var(--kl-error);
      }
      .light-list {
        list-style: none;
        margin: 0;
        padding: 0;
        display: flex;
        flex-direction: column;
        max-height: 520px;
        overflow-y: auto;
      }
      .light {
        display: flex;
        gap: 12px;
        align-items: flex-start;
        padding: 8px 4px;
        border-bottom: 1px solid var(--kl-divider);
        cursor: pointer;
      }
      .light input {
        margin-top: 2px;
      }
      .light.disabled {
        cursor: not-allowed;
        opacity: 0.6;
      }
      .hold-release input:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
      .hold-release.dimmed > .label {
        opacity: 0.6;
      }
      .light .text {
        display: flex;
        flex-direction: column;
        min-width: 0;
        flex: 1;
      }
      .nm {
        flex-wrap: nowrap;
      }
      .ellipsis {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        min-width: 0;
      }
      details summary {
        cursor: pointer;
        color: var(--kl-primary);
        font-weight: 500;
        padding: 4px 0;
      }
      .advanced {
        padding-top: 8px;
      }
      .danger-zone h3 {
        color: var(--kl-error);
      }
    `,
  ];
}

define("kl-group-settings", KlGroupSettings);
