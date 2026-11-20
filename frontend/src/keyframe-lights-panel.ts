/**
 * <keyframe-lights-panel>: the Keyframe Lights sidebar panel.
 *
 * Home Assistant sets `hass`, `narrow`, `route` and `panel`. The panel keeps
 * the stored Config read-only and edits one Light Group at a time on a draft
 * copy, which is only persisted by an explicit Save (`group/save`).
 */

import { LitElement, css, html, nothing, type PropertyValues } from "lit";
import { property, state } from "lit/decorators.js";
import { keyed } from "lit/directives/keyed.js";

import {
  deleteGroup,
  errorCode,
  errorMessage,
  fetchConfig,
  fetchLights,
  releaseHold,
  selectTimeline,
  saveGroup,
  subscribeStatus,
  validateGroup,
} from "./api";
import { newGroup } from "./defaults";
import { icon, mdiArrowLeft, mdiHomeOutline, mdiMenu } from "./icons";
import type { ReleaseHoldDetail } from "./manual-change";
import type { SelectTimelineDetail } from "./timeline-selection";
import { sharedStyles } from "./styles";
import type {
  Config,
  HomeAssistant,
  LightGroup,
  LightInfo,
  Location,
  PanelInfo,
  PanelRoute,
  StatusMap,
  Unsubscribe,
  ValidationIssue,
} from "./types";
import {
  clone,
  debounce,
  define,
  hasErrors,
  isError,
  type ConfirmRequest,
  type ToastDetail,
} from "./util";

import "./components/kl-groups-view";
import "./components/kl-group-editor";
import "./components/kl-house-view";
import type { KlHouseView } from "./components/kl-house-view";

type View = { name: "groups" } | { name: "group" } | { name: "house" };

interface Toast extends ToastDetail {
  id: number;
}

export class KeyframeLightsPanel extends LitElement {
  @property({ attribute: false }) hass?: HomeAssistant;
  @property({ type: Boolean, reflect: true }) narrow = false;
  @property({ attribute: false }) route?: PanelRoute;
  @property({ attribute: false }) panel?: PanelInfo;

  @state() private _config?: Config;
  @state() private _location?: Location;
  @state() private _lights: LightInfo[] = [];
  @state() private _status: StatusMap = {};
  @state() private _loadError?: string;
  @state() private _view: View = { name: "groups" };
  @state() private _draft?: LightGroup;
  @state() private _original = "";
  /** The Group editor is re-created (keyed) on open and discard, so typed values start afresh. */
  @state() private _editEpoch = 0;
  /** The release-minutes field of the open group shows an invalid value: Save is blocked. */
  @state() private _holdReleaseInvalid = false;
  @state() private _isNew = false;
  @state() private _issues: ValidationIssue[] = [];
  @state() private _validating = false;
  @state() private _saving = false;
  @state() private _confirm?: ConfirmRequest;
  @state() private _toasts: Toast[] = [];

  private _unsubStatus?: Promise<Unsubscribe>;
  private _loadedFor?: HomeAssistant["connection"];
  private _validateSeq = 0;
  private _toastSeq = 0;
  private _confirmReturnFocus?: HTMLElement | null;

  private _validateSoon = debounce(() => void this._validate(), 400);

  constructor() {
    super();
    this.addEventListener("kl-confirm", (ev) => this._onConfirmRequest(ev as CustomEvent<ConfirmRequest>));
    this.addEventListener("kl-toast", (ev) => this._showToast((ev as CustomEvent<ToastDetail>).detail));
    this.addEventListener("kl-release-hold", (ev) => void this._releaseHold(ev as CustomEvent<ReleaseHoldDetail>));
    this.addEventListener(
      "kl-select-timeline",
      (ev) => void this._selectTimeline(ev as CustomEvent<SelectTimelineDetail>),
    );
  }

  override connectedCallback() {
    super.connectedCallback();
    // Re-attached after a disconnect: resume the status subscription.
    if (this._loadedFor && this.hass && !this._unsubStatus) this._subscribe();
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this._unsubscribe();
    this._validateSoon.cancel();
  }

  protected override willUpdate(changed: PropertyValues<this>) {
    if (changed.has("hass") && this.hass && this.hass.connection !== this._loadedFor) {
      this._loadedFor = this.hass.connection;
      this._unsubscribe();
      this._subscribe();
      void this._load();
    }
  }

  private get _dirty(): boolean {
    return !!this._draft && (this._isNew || JSON.stringify(this._draft) !== this._original);
  }

  /** Unsaved keyframe moves in the house overview. */
  private get _houseDirty(): boolean {
    return this._view.name === "house" && !!(this.renderRoot?.querySelector("kl-house-view") as KlHouseView | null)?.dirty;
  }

  /** Leave the house overview, after confirming when it has unsaved changes. */
  private async _leaveHouse(go: () => void) {
    if (this._houseDirty) {
      const ok = await this._ask({
        heading: "Discard unsaved changes?",
        message: "Keyframes you moved in the house overview have not been saved.",
        confirmLabel: "Discard",
        cancelLabel: "Keep editing",
        danger: true,
      });
      if (!ok) return;
    }
    go();
  }

  // --- data -------------------------------------------------------------------

  private async _load() {
    if (!this.hass) return;
    try {
      const [cfg, lights] = await Promise.all([fetchConfig(this.hass), fetchLights(this.hass)]);
      this._config = cfg.config;
      this._location = cfg.location;
      this._lights = lights.lights;
      this._loadError = undefined;
    } catch (err) {
      const code = errorCode(err);
      this._loadError =
        code === "unauthorized"
          ? "Only administrators can edit Keyframe Lights."
          : code === "not_loaded"
            ? "The Keyframe Lights integration isn’t loaded. Check Settings → Devices & services."
            : errorMessage(err);
    }
  }

  private _subscribe() {
    if (!this.hass || !this.isConnected) return;
    this._unsubStatus = subscribeStatus(this.hass, (ev) => {
      this._status = ev.status ?? {};
    });
    this._unsubStatus.catch(() => {
      this._unsubStatus = undefined;
    });
  }

  private _unsubscribe() {
    const unsub = this._unsubStatus;
    this._unsubStatus = undefined;
    unsub?.then((fn) => fn()).catch(() => undefined);
  }

  private async _validate() {
    if (!this.hass || !this._draft) return;
    const seq = ++this._validateSeq;
    this._validating = true;
    try {
      const res = await validateGroup(this.hass, this._draft);
      if (seq === this._validateSeq) this._issues = res.issues ?? [];
    } catch (err) {
      if (seq === this._validateSeq) {
        this._issues = [];
        this._showToast({ message: `Validation failed: ${errorMessage(err)}`, kind: "error" });
      }
    } finally {
      if (seq === this._validateSeq) this._validating = false;
    }
  }

  private async _selectTimeline(ev: CustomEvent<SelectTimelineDetail>) {
    ev.stopPropagation();
    const { groupId, timelineId, turnOn } = ev.detail;
    if (!this.hass) return;
    const group = this._config?.groups[groupId];
    const name = group?.name ?? "the Light Group";
    try {
      await selectTimeline(this.hass, groupId, timelineId, turnOn);
      const timeline = timelineId ? group?.timelines[timelineId] : undefined;
      this._showToast({
        message: timelineId
          ? `${name}: “${timeline?.name || "Unnamed Timeline"}” selected`
          : `${name}: back to Automatic (weekday Timelines)`,
        kind: "info",
      });
    } catch (err) {
      const code = errorCode(err);
      this._showToast({
        message:
          code === "not_found"
            ? "That Timeline is not saved (any more). Save the Light Group and try again."
            : code === "unknown_command"
              ? "Selecting a Timeline needs a newer Keyframe Lights. Update the integration and restart Home Assistant."
              : `Selecting the Timeline failed: ${errorMessage(err)}`,
        kind: "error",
      });
    }
  }

  private async _releaseHold(ev: CustomEvent<ReleaseHoldDetail>) {
    ev.stopPropagation();
    const { groupId, entityId } = ev.detail;
    if (!this.hass) return;
    const groupName = this._config?.groups[groupId]?.name ?? "the Light Group";
    const lightName = entityId ? this._lights.find((l) => l.entity_id === entityId)?.name ?? entityId : undefined;
    try {
      await releaseHold(this.hass, groupId, entityId);
      this._showToast({
        message: lightName ? `Released ${lightName}: back on the Timeline` : `Released ${groupName}: back on the Timeline`,
        kind: "info",
      });
    } catch (err) {
      const code = errorCode(err);
      this._showToast({
        message:
          code === "not_found"
            ? "Nothing to release: the Manual Hold has already ended."
            : code === "unknown_command"
              ? "Release needs a newer Keyframe Lights. Adjust the Group Light to end the Manual Hold."
              : `Release failed: ${errorMessage(err)}`,
        kind: code === "not_found" ? "info" : "error",
      });
    }
  }

  // --- navigation ---------------------------------------------------------------

  /** Run `go` now, or after the user agreed to discard unsaved changes. */
  private async _guard(go: () => void) {
    if (this._dirty) {
      const ok = await this._ask({
        heading: "Discard unsaved changes?",
        message: `Your changes to “${this._draft?.name}” have not been saved.`,
        confirmLabel: "Discard",
        cancelLabel: "Keep editing",
        danger: true,
      });
      if (!ok) return;
    }
    go();
  }

  private _openGroup(group: LightGroup, isNew = false) {
    this._draft = clone(group);
    this._original = JSON.stringify(group);
    this._isNew = isNew;
    this._issues = [];
    this._holdReleaseInvalid = false;
    this._editEpoch++;
    this._view = { name: "group" };
    this._validateSoon();
  }

  private _toList() {
    this._validateSoon.cancel();
    this._validateSeq++;
    this._draft = undefined;
    this._isNew = false;
    this._issues = [];
    this._holdReleaseInvalid = false;
    this._view = { name: "groups" };
  }

  private _back = () =>
    this._view.name === "house" ? this._leaveHouse(() => this._toList()) : this._guard(() => this._toList());

  private _openHouse = () => {
    this._view = { name: "house" };
  };

  private _discard = async () => {
    if (!this._draft) return;
    const ok = await this._ask({
      heading: "Discard changes?",
      message: this._isNew ? "This new Light Group will not be created." : "The Light Group goes back to its saved state.",
      confirmLabel: "Discard",
      danger: true,
    });
    if (!ok) return;
    if (this._isNew) {
      this._toList();
    } else {
      this._draft = JSON.parse(this._original) as LightGroup;
      this._holdReleaseInvalid = false;
      this._editEpoch++;
      this._validateSoon();
    }
  };

  private _save = async () => {
    if (!this.hass || !this._draft || this._saving) return;
    this._saving = true;
    const group = clone(this._draft);
    try {
      const res = await saveGroup(this.hass, group);
      this._issues = res.issues ?? [];
      if (res.saved) {
        this._original = JSON.stringify(group);
        this._isNew = false;
        this._showToast({ message: `Saved “${group.name}”`, kind: "info" });
        await this._load();
      } else {
        const n = this._issues.filter(isError).length;
        this._showToast({ message: `Not saved: ${n} error${n === 1 ? "" : "s"} to fix`, kind: "error" });
      }
    } catch (err) {
      this._showToast({ message: `Save failed: ${errorMessage(err)}`, kind: "error" });
    } finally {
      this._saving = false;
    }
  };

  private async _deleteGroup(groupId: string) {
    const group = this._config?.groups[groupId] ?? (this._draft?.id === groupId ? this._draft : undefined);
    if (!group || !this.hass) return;
    const ok = await this._ask({
      heading: `Delete “${group.name}”?`,
      message: "Its Scenes and Timelines are removed and its lights are no longer driven. This cannot be undone.",
      confirmLabel: "Delete",
      danger: true,
    });
    if (!ok) return;
    const stored = !!this._config?.groups[groupId];
    try {
      if (stored) await deleteGroup(this.hass, groupId);
      if (this._draft?.id === groupId) this._toList();
      this._showToast({ message: `Deleted “${group.name}”`, kind: "info" });
      await this._load();
    } catch (err) {
      this._showToast({ message: `Delete failed: ${errorMessage(err)}`, kind: "error" });
    }
  }

  // --- dialog & toasts --------------------------------------------------------------

  private _ask(options: Omit<ConfirmRequest, "resolve">): Promise<boolean> {
    return new Promise((resolve) => this._onConfirmRequest(new CustomEvent("kl-confirm", { detail: { ...options, resolve } })));
  }

  private _onConfirmRequest(ev: CustomEvent<ConfirmRequest>) {
    ev.stopPropagation();
    this._confirm?.resolve(false);
    this._confirmReturnFocus = this._deepActiveElement();
    this._confirm = ev.detail;
    void this.updateComplete.then(() => {
      (this.renderRoot.querySelector(".dialog [data-autofocus]") as HTMLElement | null)?.focus();
    });
  }

  private _closeConfirm(ok: boolean) {
    const req = this._confirm;
    this._confirm = undefined;
    req?.resolve(ok);
    const target = this._confirmReturnFocus;
    this._confirmReturnFocus = undefined;
    if (target?.isConnected) target.focus();
  }

  private _deepActiveElement(): HTMLElement | null {
    let el: Element | null = document.activeElement;
    while (el?.shadowRoot?.activeElement) el = el.shadowRoot.activeElement;
    return el as HTMLElement | null;
  }

  private _onDialogKey(ev: KeyboardEvent) {
    if (ev.key === "Escape") {
      ev.preventDefault();
      this._closeConfirm(false);
    } else if (ev.key === "Tab") {
      const buttons = [...this.renderRoot.querySelectorAll<HTMLElement>(".dialog button")];
      if (!buttons.length) return;
      const idx = buttons.indexOf(this.renderRoot.querySelector(".dialog button:focus") as HTMLElement);
      const next = ev.shiftKey ? (idx <= 0 ? buttons.length - 1 : idx - 1) : (idx + 1) % buttons.length;
      ev.preventDefault();
      buttons[next].focus();
    }
  }

  private _showToast(detail: ToastDetail) {
    const toast: Toast = { ...detail, id: ++this._toastSeq };
    this._toasts = [...this._toasts, toast].slice(-3);
    window.setTimeout(() => {
      this._toasts = this._toasts.filter((t) => t.id !== toast.id);
    }, detail.kind === "error" ? 6000 : 3000);
  }

  // --- render -------------------------------------------------------------------------

  private _toggleMenu = () => {
    this.dispatchEvent(new Event("hass-toggle-menu", { bubbles: true, composed: true }));
  };

  protected override render() {
    const editing = this._view.name === "group" && this._draft;
    const house = this._view.name === "house";
    const errors = this._issues.filter(isError).length;
    const saveBlocked = !this._dirty || this._saving || hasErrors(this._issues) || this._holdReleaseInvalid;
    return html`
      <div class="layout">
        <header class="toolbar">
          ${this.narrow
            ? html`<button class="icon-btn" @click=${this._toggleMenu} aria-label="Open sidebar" title="Sidebar">
                ${icon(mdiMenu)}
              </button>`
            : nothing}
          ${editing || house
            ? html`<button class="icon-btn" @click=${this._back} aria-label="Back to Light Groups" title="Back">
                ${icon(mdiArrowLeft)}
              </button>`
            : nothing}
          <h1 class="title">
            ${editing ? this._draft!.name || "Unnamed Light Group" : house ? "Whole house" : this.panel?.title || "Keyframe Lights"}
            ${editing && this._dirty ? html`<span class="dirty" title="Unsaved changes">● <span>Unsaved</span></span>` : nothing}
          </h1>
          ${editing
            ? html`
                <button class="btn tb" @click=${this._discard} ?disabled=${!this._dirty || this._saving}>Discard</button>
                <button
                  class="btn tb primary"
                  @click=${this._save}
                  ?disabled=${saveBlocked}
                  title=${errors ? `Fix ${errors} error${errors === 1 ? "" : "s"} to save` : this._holdReleaseInvalid ? "Fix Back to the Timeline after to save" : this._dirty ? "Save" : "No changes"}
                >
                  ${this._saving ? "Saving…" : "Save"}
                </button>
              `
            : nothing}
          ${!editing && !house && this._config && Object.keys(this._config.groups).length
            ? html`<button class="btn tb" @click=${this._openHouse} title="All Light Groups on one timeline">
                ${icon(mdiHomeOutline, 18)}<span class="tb-label">Whole house</span>
              </button>`
            : nothing}
        </header>
        <main class="content">${this._renderContent()}</main>
      </div>
      ${this._confirm ? this._renderConfirm(this._confirm) : nothing}
      <div class="toasts" role="status" aria-live="polite">
        ${this._toasts.map((t) => html`<div class="toast ${t.kind}">${t.message}</div>`)}
      </div>
    `;
  }

  private _renderContent() {
    if (this._loadError) {
      return html`<div class="wrap"><div class="card stack">
        <h2>Could not load Keyframe Lights</h2>
        <p class="muted">${this._loadError}</p>
        <div><button class="btn" @click=${() => this._load()}>Retry</button></div>
      </div></div>`;
    }
    if (!this._config || !this._location) {
      return html`<div class="wrap"><div class="empty">Loading…</div></div>`;
    }
    if (this._view.name === "group" && this._draft) {
      return keyed(this._editEpoch, html`<kl-group-editor
        class="wrap"
        .hass=${this.hass}
        .group=${this._draft}
        .savedConfig=${this._config}
        .lights=${this._lights}
        .location=${this._location}
        .issues=${this._issues}
        .validating=${this._validating}
        .status=${this._status[this._draft.id]}
        .narrow=${this.narrow}
        .isNew=${this._isNew}
        @group-changed=${(ev: CustomEvent<LightGroup>) => {
          this._draft = ev.detail;
          this._validateSoon();
        }}
        @hold-release-invalid=${(ev: CustomEvent<boolean>) => (this._holdReleaseInvalid = ev.detail)}
        @delete-group=${() => this._deleteGroup(this._draft!.id)}
      ></kl-group-editor>`);
    }
    if (this._view.name === "house") {
      return html`<kl-house-view
        class="wrap"
        .hass=${this.hass}
        .config=${this._config}
        .lights=${this._lights}
        .status=${this._status}
        .location=${this._location}
        .narrow=${this.narrow}
        @open-group=${(ev: CustomEvent<string>) =>
          this._leaveHouse(() => {
            const group = this._config?.groups[ev.detail];
            if (group) this._openGroup(group);
          })}
        @config-saved=${() => this._load()}
      ></kl-house-view>`;
    }
    return html`<kl-groups-view
      class="wrap"
      .config=${this._config}
      .lights=${this._lights}
      .status=${this._status}
      .timeZone=${this._location?.time_zone}
      @open-group=${(ev: CustomEvent<string>) => {
        const group = this._config?.groups[ev.detail];
        if (group) this._openGroup(group);
      }}
      @create-group=${() => this._openGroup(newGroup(this._uniqueName()), true)}
      @delete-group=${(ev: CustomEvent<string>) => this._deleteGroup(ev.detail)}
    ></kl-groups-view>`;
  }

  private _uniqueName(): string {
    const names = new Set(Object.values(this._config?.groups ?? {}).map((g) => g.name));
    let name = "New Light Group";
    for (let i = 2; names.has(name); i++) name = `New Light Group ${i}`;
    return name;
  }

  private _renderConfirm(req: ConfirmRequest) {
    return html`
      <div class="scrim" @click=${() => this._closeConfirm(false)}></div>
      <div
        class="dialog card"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="dlg-h"
        aria-describedby="dlg-m"
        @keydown=${this._onDialogKey}
      >
        <h2 id="dlg-h">${req.heading}</h2>
        <p id="dlg-m" class="muted">${req.message}</p>
        <div class="row actions">
          <button class="btn" data-autofocus @click=${() => this._closeConfirm(false)}>${req.cancelLabel ?? "Cancel"}</button>
          <button class="btn primary ${req.danger ? "danger" : ""}" @click=${() => this._closeConfirm(true)}>
            ${req.confirmLabel ?? "OK"}
          </button>
        </div>
      </div>
    `;
  }

  static override styles = [
    sharedStyles,
    css`
      :host {
        display: block;
        height: 100%;
        background: var(--kl-bg);
        -webkit-font-smoothing: antialiased;
      }
      .layout {
        display: flex;
        flex-direction: column;
        height: 100%;
      }
      .toolbar {
        position: sticky;
        top: 0;
        z-index: 4;
        display: flex;
        align-items: center;
        gap: 4px;
        height: var(--header-height, 56px);
        padding: 0 12px;
        padding-left: max(12px, env(safe-area-inset-left));
        padding-right: max(12px, env(safe-area-inset-right));
        background: var(--app-header-background-color, var(--kl-primary));
        color: var(--app-header-text-color, var(--kl-on-primary));
        border-bottom: var(--app-header-border-bottom, none);
        flex: none;
      }
      .title {
        flex: 1 1 auto;
        margin: 0 0 0 8px;
        font-size: 20px;
        font-weight: 400;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        min-width: 0;
      }
      .dirty {
        font-size: 12px;
        opacity: 0.85;
        margin-left: 8px;
        vertical-align: middle;
      }
      .btn.tb {
        color: inherit;
        border-color: color-mix(in srgb, currentColor 35%, transparent);
        margin-left: 4px;
      }
      .btn.tb.primary {
        background: var(--app-header-text-color, var(--kl-on-primary));
        color: var(--app-header-background-color, var(--kl-primary));
        border-color: transparent;
      }
      :host([narrow]) .dirty span {
        display: none;
      }
      :host([narrow]) .btn.tb {
        padding: 0 10px;
      }
      :host([narrow]) .tb-label {
        display: none;
      }
      .content {
        flex: 1 1 auto;
        overflow-x: hidden;
        overflow-y: auto;
        min-width: 0;
      }
      .wrap {
        display: block;
        max-width: 1280px;
        margin: 0 auto;
        padding: var(--kl-gutter);
        padding-bottom: calc(var(--kl-gutter) + env(safe-area-inset-bottom));
      }
      .scrim {
        position: fixed;
        inset: 0;
        background: rgba(0, 0, 0, 0.45);
        z-index: 10;
      }
      .dialog {
        position: fixed;
        z-index: 11;
        left: 50%;
        top: 50%;
        transform: translate(-50%, -50%);
        width: min(420px, calc(100vw - 32px));
        display: flex;
        flex-direction: column;
        gap: 8px;
        padding: 24px;
        border-radius: var(--ha-dialog-border-radius, 24px);
        box-shadow: 0 10px 40px rgba(0, 0, 0, 0.35);
      }
      .dialog p {
        margin: 0 0 8px;
      }
      .actions {
        justify-content: flex-end;
      }
      .toasts {
        position: fixed;
        z-index: 12;
        left: 50%;
        bottom: calc(16px + env(safe-area-inset-bottom));
        transform: translateX(-50%);
        display: flex;
        flex-direction: column;
        gap: 8px;
        width: min(480px, calc(100vw - 32px));
        pointer-events: none;
      }
      .toast {
        background: #323232;
        color: #fff;
        padding: 12px 16px;
        border-radius: 8px;
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.3);
      }
      .toast.error {
        border-left: 4px solid var(--kl-error);
      }
    `,
  ];
}

define("keyframe-lights-panel", KeyframeLightsPanel);

declare global {
  interface HTMLElementTagNameMap {
    "keyframe-lights-panel": KeyframeLightsPanel;
  }
}
