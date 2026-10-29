import { LitElement, css, html, nothing } from "lit";
import { property, state } from "lit/decorators.js";

import { icon, mdiAlert, mdiAlertCircle } from "../icons";
import { sharedStyles } from "../styles";
import type { Config, GroupStatus, HomeAssistant, LightGroup, LightInfo, Location, ValidationIssue } from "../types";
import { define, isError } from "../util";

import "./kl-group-settings";
import "./kl-hold-banner";
import "./kl-scene-library";
import "./kl-timeline-editor";
import "./kl-timeline-switcher";

export type EditorTab = "settings" | "scenes" | "timelines";

export interface SelectionDetail {
  tab?: EditorTab;
  sceneId?: string | null;
  timelineId?: string | null;
  keyframeId?: string | null;
}

const TABS: { id: EditorTab; label: string }[] = [
  { id: "timelines", label: "Timelines" },
  { id: "scenes", label: "Scenes" },
  { id: "settings", label: "Settings" },
];

const TIMELINE_CODES = new Set(["weekday_gap", "weekday_overlap", "no_keyframes", "overlap", "order", "invalid_keyframe"]);

export function issueTab(issue: ValidationIssue): EditorTab {
  if (issue.timeline_id || TIMELINE_CODES.has(issue.code)) return "timelines";
  if (issue.scene_id || issue.code === "unsupported_setting") return "scenes";
  return "settings";
}

/** Editor for one draft Light Group: tabs for Timelines, Scenes and Settings. */
export class KlGroupEditor extends LitElement {
  @property({ attribute: false }) hass?: HomeAssistant;
  @property({ attribute: false }) group!: LightGroup;
  @property({ attribute: false }) savedConfig?: Config;
  @property({ attribute: false }) lights: LightInfo[] = [];
  @property({ attribute: false }) location?: Location;
  @property({ attribute: false }) issues: ValidationIssue[] = [];
  @property({ attribute: false }) status?: GroupStatus;
  @property({ type: Boolean }) validating = false;
  @property({ type: Boolean }) narrow = false;
  @property({ type: Boolean }) isNew = false;

  @state() private _tab: EditorTab = "timelines";
  @state() private _sceneId: string | null = null;
  @state() private _timelineId: string | null = null;
  @state() private _keyframeId: string | null = null;
  @state() private _issuesOpen = false;

  override connectedCallback() {
    super.connectedCallback();
    if (this.isNew) this._tab = "settings";
  }

  private _select = (ev: CustomEvent<SelectionDetail>) => {
    ev.stopPropagation();
    const d = ev.detail;
    if (d.tab) this._setTab(d.tab);
    if (d.sceneId !== undefined) this._sceneId = d.sceneId;
    if (d.timelineId !== undefined) this._timelineId = d.timelineId;
    if (d.keyframeId !== undefined) this._keyframeId = d.keyframeId;
  };

  private _setTab(tab: EditorTab) {
    if (tab === this._tab) return;
    this._tab = tab;
    // Show the new tab from its top when the page was scrolled down.
    if (this.getBoundingClientRect().top < 0) this.scrollIntoView({ block: "start" });
  }

  private _goToIssue(issue: ValidationIssue) {
    this._setTab(issueTab(issue));
    if (issue.scene_id) this._sceneId = issue.scene_id;
    if (issue.timeline_id) this._timelineId = issue.timeline_id;
    if (issue.keyframe_ids?.length) this._keyframeId = issue.keyframe_ids[0];
  }

  private _onTabKey(ev: KeyboardEvent) {
    const idx = TABS.findIndex((t) => t.id === this._tab);
    let next = idx;
    if (ev.key === "ArrowRight") next = (idx + 1) % TABS.length;
    else if (ev.key === "ArrowLeft") next = (idx - 1 + TABS.length) % TABS.length;
    else if (ev.key === "Home") next = 0;
    else if (ev.key === "End") next = TABS.length - 1;
    else return;
    ev.preventDefault();
    this._setTab(TABS[next].id);
    void this.updateComplete.then(() =>
      (this.renderRoot.querySelector(`[role="tab"][aria-selected="true"]`) as HTMLElement | null)?.focus(),
    );
  }

  protected override render() {
    const errors = this.issues.filter(isError);
    const warnings = this.issues.filter((i) => !isError(i));
    const countFor = (tab: EditorTab) => this.issues.filter((i) => issueTab(i) === tab);
    return html`
      ${this.isNew
        ? nothing
        : html`<kl-hold-banner
            .status=${this.status}
            .groupId=${this.group.id}
            .lights=${this.lights}
            .timeZone=${this.location?.time_zone}
          ></kl-hold-banner>`}
      ${this.isNew
        ? nothing
        : html`<kl-timeline-switcher
            .group=${this.group}
            .savedConfig=${this.savedConfig}
            .status=${this.status}
            .timeZone=${this.location?.time_zone}
          ></kl-timeline-switcher>`}
      ${this.issues.length
        ? html`<section class="card summary ${errors.length ? "has-errors" : ""}">
            <button class="summary-head" aria-expanded=${this._issuesOpen} @click=${() => (this._issuesOpen = !this._issuesOpen)}>
              ${icon(errors.length ? mdiAlertCircle : mdiAlert, 20)}
              <span>
                ${errors.length ? `${errors.length} error${errors.length === 1 ? "" : "s"}` : ""}
                ${errors.length && warnings.length ? " · " : ""}
                ${warnings.length ? `${warnings.length} warning${warnings.length === 1 ? "" : "s"}` : ""}
                ${errors.length ? html`<span class="muted"> — fix errors to save</span>` : nothing}
              </span>
              <span class="spacer"></span>
              <span class="muted small">${this._issuesOpen ? "Hide" : "Show"}</span>
            </button>
            ${this._issuesOpen
              ? html`<ul class="issues">
                  ${this.issues.map(
                    (issue) => html`<li>
                      <button class="issue ${isError(issue) ? "error" : "warning"}" @click=${() => this._goToIssue(issue)}>
                        ${icon(isError(issue) ? mdiAlertCircle : mdiAlert, 18)}<span>${issue.message}</span>
                      </button>
                    </li>`,
                  )}
                </ul>`
              : nothing}
          </section>`
        : nothing}

      <div class="tabs" role="tablist" aria-label="Light Group editor" @keydown=${this._onTabKey}>
        ${TABS.map((t) => {
          const tabIssues = countFor(t.id);
          const tabErrors = tabIssues.filter(isError).length;
          return html`<button
            role="tab"
            id="tab-${t.id}"
            aria-selected=${this._tab === t.id}
            aria-controls="panel-${t.id}"
            tabindex=${this._tab === t.id ? 0 : -1}
            @click=${() => this._setTab(t.id)}
          >
            ${t.label}
            ${tabIssues.length
              ? html`<span class="count ${tabErrors ? "error" : "warning"}" aria-label="${tabIssues.length} issues">${tabIssues.length}</span>`
              : nothing}
          </button>`;
        })}
        <span class="spacer"></span>
        ${this.validating ? html`<span class="muted small checking">Checking…</span>` : nothing}
      </div>

      <div role="tabpanel" id="panel-${this._tab}" aria-labelledby="tab-${this._tab}" @selection-changed=${this._select}>
        ${this._renderTab()}
      </div>
    `;
  }

  private _renderTab() {
    switch (this._tab) {
      case "settings":
        return html`<kl-group-settings
          .group=${this.group}
          .savedConfig=${this.savedConfig}
          .lights=${this.lights}
          .issues=${this.issues.filter((i) => issueTab(i) === "settings")}
          .status=${this.status}
          .timeZone=${this.location?.time_zone}
          .isNew=${this.isNew}
        ></kl-group-settings>`;
      case "scenes":
        return html`<kl-scene-library
          .hass=${this.hass}
          .group=${this.group}
          .lights=${this.lights}
          .issues=${this.issues.filter((i) => issueTab(i) === "scenes")}
          .selectedSceneId=${this._sceneId}
        ></kl-scene-library>`;
      case "timelines":
        return html`<kl-timeline-editor
          .hass=${this.hass}
          .group=${this.group}
          .lights=${this.lights}
          .location=${this.location}
          .issues=${this.issues.filter((i) => issueTab(i) === "timelines")}
          .status=${this.status}
          .narrow=${this.narrow}
          .selectedTimelineId=${this._timelineId}
          .selectedKeyframeId=${this._keyframeId}
        ></kl-timeline-editor>`;
    }
  }

  static override styles = [
    sharedStyles,
    css`
      :host {
        display: block;
      }
      .summary {
        padding: 0;
        margin-bottom: 12px;
        overflow: hidden;
      }
      .summary-head {
        display: flex;
        align-items: center;
        gap: 10px;
        width: 100%;
        padding: 12px 16px;
        background: none;
        border: none;
        cursor: pointer;
        text-align: left;
      }
      .summary .summary-head .icon {
        color: var(--kl-warning);
      }
      .summary.has-errors .summary-head .icon {
        color: var(--kl-error);
      }
      .issues {
        list-style: none;
        margin: 0;
        padding: 0 12px 12px;
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .issues button {
        width: 100%;
        border: none;
        text-align: left;
        cursor: pointer;
        color: inherit;
      }
      .tabs {
        display: flex;
        align-items: center;
        gap: 4px;
        border-bottom: 1px solid var(--kl-divider);
        margin-bottom: 16px;
        overflow-x: auto;
        scrollbar-width: none;
      }
      [role="tab"] {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        background: none;
        border: none;
        border-bottom: 2px solid transparent;
        padding: 10px 14px;
        font-weight: 500;
        color: var(--kl-text-2);
        cursor: pointer;
        white-space: nowrap;
      }
      [role="tab"][aria-selected="true"] {
        color: var(--kl-primary);
        border-bottom-color: var(--kl-primary);
      }
      .count {
        font-size: 11px;
        min-width: 18px;
        height: 18px;
        padding: 0 5px;
        border-radius: 9px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        color: #fff;
      }
      .count.error {
        background: var(--kl-error);
      }
      .count.warning {
        background: var(--kl-warning);
      }
      .checking {
        padding-right: 4px;
        white-space: nowrap;
      }
    `,
  ];
}

define("kl-group-editor", KlGroupEditor);
