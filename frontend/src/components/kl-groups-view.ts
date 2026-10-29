import { LitElement, css, html, nothing } from "lit";
import { property } from "lit/decorators.js";

import { icon, mdiChevronRight, mdiDelete, mdiPlus } from "../icons";
import { formatAt, requestRelease, sourceIcon, sourceShort } from "../manual-change";
import { sharedStyles } from "../styles";
import type { Config, GroupStatus, LightGroup, LightInfo, ManualChangeRecord, StatusMap } from "../types";
import { define, findKeyframe, fire, keyframeAnchorLabel, sceneName } from "../util";

/** The Light Groups list with live status. */
export class KlGroupsView extends LitElement {
  @property({ attribute: false }) config?: Config;
  @property({ attribute: false }) lights: LightInfo[] = [];
  @property({ attribute: false }) status: StatusMap = {};
  @property({ attribute: false }) timeZone?: string;

  protected override render() {
    const groups = Object.values(this.config?.groups ?? {});
    const free = this.lights.filter((l) => !l.group_id).length;
    return html`
      <div class="head row">
        <div class="stack-tight">
          <h2>Light Groups</h2>
          <span class="muted small">
            ${groups.length} Light Group${groups.length === 1 ? "" : "s"} · ${free} light${free === 1 ? "" : "s"} not in a group
          </span>
        </div>
        <span class="spacer"></span>
        <button class="btn primary" @click=${() => fire(this, "create-group")}>${icon(mdiPlus, 18)} New Light Group</button>
      </div>
      ${groups.length
        ? html`<ul class="grid" role="list">${groups.map((g) => this._renderGroup(g, this.status[g.id]))}</ul>`
        : html`<div class="card empty">
            <h3>No Light Groups yet</h3>
            <p>A Light Group is a set of lights (typically one room) that share Scenes, Timelines and a dimmer.</p>
            <button class="btn primary" @click=${() => fire(this, "create-group")}>${icon(mdiPlus, 18)} Create your first Light Group</button>
          </div>`}
    `;
  }

  private _renderGroup(group: LightGroup, status: GroupStatus | undefined) {
    const timeline = status?.active_timeline_id ? group.timelines[status.active_timeline_id] : undefined;
    const prev = findKeyframe(group, status?.previous_keyframe_id);
    const next = findKeyframe(group, status?.next_keyframe_id);
    const heldLights = status?.manual_hold?.lights ?? [];
    const names = group.lights.map((id) => this.lights.find((l) => l.entity_id === id)?.name ?? id);
    return html`
      <li class="card group">
        <button class="open" @click=${() => fire(this, "open-group", group.id)} aria-label="Edit ${group.name}">
          <div class="row top">
            <h3 class="name">${group.name}</h3>
            <span class="spacer"></span>
            ${icon(mdiChevronRight)}
          </div>
          <div class="row badges">
            ${status
              ? html`
                  <span class="badge ${status.is_on ? "on" : ""}">
                    ${status.is_on
                      ? `On${status.displayed_brightness != null ? ` · ${Math.round(status.displayed_brightness)}%` : ""}`
                      : "Off"}
                  </span>
                  ${status.paused ? html`<span class="badge warn">Timeline Pause</span>` : nothing}
                  ${status.manual_hold?.group
                    ? html`<span class="badge warn">Manual Hold</span>`
                    : heldLights.length
                      ? html`<span class="badge warn">Manual Hold · ${heldLights.length} light${heldLights.length === 1 ? "" : "s"}</span>`
                      : nothing}
                  ${status.selected_timeline_id && group.timelines[status.selected_timeline_id]
                    ? html`<span class="badge primary" title="Selected until Automatic is chosen">${group.timelines[status.selected_timeline_id].name || "Unnamed Timeline"} selected</span>`
                    : nothing}
                  ${status.previewing ? html`<span class="badge primary">Preview</span>` : nothing}
                `
              : html`<span class="badge">No status</span>`}
          </div>
          ${status
            ? html`<div class="now small">
                ${prev
                  ? html`<div><span class="muted">Now:</span> ${sceneName(group, prev.keyframe.scene_id)}
                      <span class="muted">(since ${keyframeAnchorLabel(prev.keyframe)})</span></div>`
                  : nothing}
                ${next
                  ? html`<div><span class="muted">Next:</span> ${sceneName(group, next.keyframe.scene_id)}
                      <span class="muted">at ${keyframeAnchorLabel(next.keyframe)}</span></div>`
                  : nothing}
                ${timeline ? html`<div class="muted">Active Timeline: ${timeline.name}</div>` : nothing}
              </div>`
            : nothing}
          <div class="muted small members">
            ${names.length ? names.join(", ") : "No lights yet"}
          </div>
        </button>
        ${this._renderHoldCause(group, status)}
        <div class="row foot">
          <span class="muted small">${Object.keys(group.scenes).length} Scenes · ${Object.keys(group.timelines).length} Timelines</span>
          <span class="spacer"></span>
          <button class="icon-btn danger" @click=${() => fire(this, "delete-group", group.id)} aria-label="Delete ${group.name}" title="Delete">
            ${icon(mdiDelete, 20)}
          </button>
        </div>
      </li>
    `;
  }

  /** One line under the status: what put the group (or its lights) on Manual Hold, plus Release. */
  private _renderHoldCause(group: LightGroup, status: GroupStatus | undefined) {
    const hold = status?.manual_hold;
    if (!hold || (!hold.group && !hold.lights?.length)) return nothing;
    let rec: ManualChangeRecord | null | undefined;
    let more = 0;
    if (hold.group) {
      rec = status?.hold_cause;
    } else {
      const causes = Object.values(status?.held_light_causes ?? {}).sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
      rec = causes[0];
      more = hold.lights.length - 1;
    }
    const text = rec ? `${sourceShort(rec)} · ${rec.light_name || rec.entity_id}` : "Caused by a Manual Change";
    const at = rec ? formatAt(rec.at, this.timeZone) : "";
    return html`<div class="row hold">
      ${rec ? sourceIcon(rec.source, 16) : nothing}
      <span class="cause small" title=${rec?.summary ?? text}>${text}</span>
      ${at || more > 0
        ? html`<span class="at small">${at ? ` · ${at}` : ""}${more > 0 ? html`<span class="muted"> +${more} more</span>` : nothing}</span>`
        : nothing}
      <span class="spacer"></span>
      <button
        class="btn small-btn"
        @click=${() => requestRelease(this, { groupId: group.id })}
        title="End the Manual Hold: the Timeline drives every light again"
        aria-label="Release Manual Hold of ${group.name}"
      >
        Release
      </button>
    </div>`;
  }

  static override styles = [
    sharedStyles,
    css`
      .head {
        margin-bottom: 16px;
      }
      .stack-tight {
        display: flex;
        flex-direction: column;
      }
      .grid {
        list-style: none;
        margin: 0;
        padding: 0;
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(min(100%, 320px), 1fr));
        gap: 16px;
      }
      .group {
        display: flex;
        flex-direction: column;
        padding: 0;
        overflow: hidden;
      }
      .open {
        display: flex;
        flex-direction: column;
        gap: 10px;
        text-align: left;
        background: none;
        border: none;
        padding: 16px 16px 8px;
        cursor: pointer;
        color: inherit;
        width: 100%;
      }
      .open:hover {
        background: color-mix(in srgb, var(--kl-primary) 5%, transparent);
      }
      .top .icon {
        color: var(--kl-text-2);
      }
      .name {
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .badges {
        gap: 6px;
      }
      .now {
        display: flex;
        flex-direction: column;
        gap: 2px;
      }
      .members {
        overflow: hidden;
        text-overflow: ellipsis;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
      }
      .hold {
        flex-wrap: nowrap;
        gap: 6px;
        margin: 0 12px 8px 16px;
        padding: 4px 4px 4px 10px;
        border-radius: 8px;
        background: color-mix(in srgb, var(--kl-warning) 10%, transparent);
      }
      .hold > .icon {
        color: var(--kl-text-2);
      }
      .cause {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        min-width: 0;
      }
      .at {
        white-space: pre;
        flex: none;
        margin-left: -6px;
      }
      .small-btn {
        min-height: 28px;
        padding: 0 10px;
        font-size: 13px;
        flex: none;
      }
      .foot {
        padding: 0 8px 8px 16px;
        border-top: 1px solid var(--kl-divider);
        padding-top: 4px;
      }
      .icon-btn.danger {
        color: var(--kl-text-2);
      }
      .icon-btn.danger:hover {
        color: var(--kl-error);
      }
      .empty p {
        max-width: 420px;
        margin: 8px auto 16px;
      }
    `,
  ];
}

define("kl-groups-view", KlGroupsView);
