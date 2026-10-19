import { LitElement, css, html, nothing } from "lit";
import { property } from "lit/decorators.js";

import { icon, mdiChevronRight, mdiDelete, mdiPlus } from "../icons";
import { sharedStyles } from "../styles";
import type { Config, GroupStatus, LightGroup, LightInfo, StatusMap } from "../types";
import { define, findKeyframe, fire, keyframeAnchorLabel, sceneName } from "../util";

/** The Light Groups list with live status. */
export class KlGroupsView extends LitElement {
  @property({ attribute: false }) config?: Config;
  @property({ attribute: false }) lights: LightInfo[] = [];
  @property({ attribute: false }) status: StatusMap = {};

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
