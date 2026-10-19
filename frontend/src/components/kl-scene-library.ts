import { LitElement, css, html, nothing } from "lit";
import { property, state } from "lit/decorators.js";

import { captureLights, errorMessage } from "../api";
import { newScene } from "../defaults";
import { icon, mdiAlert, mdiAlertCircle, mdiCamera, mdiCopy, mdiDelete, mdiLightbulb, mdiPlus } from "../icons";
import { ScenePreviewController } from "../preview";
import { sharedStyles } from "../styles";
import type { HomeAssistant, LightGroup, LightInfo, LightSetting, Scene, ValidationIssue } from "../types";
import {
  askConfirm,
  capabilitiesFor,
  cssRgb,
  define,
  describeSetting,
  emptySetting,
  fire,
  isError,
  limitToCapabilities,
  mergeSetting,
  newId,
  previewRgb,
  produce,
  toast,
  unionCapabilities,
} from "../util";
import type { SelectionDetail } from "./kl-group-editor";

import "./kl-light-setting-editor";

/** The Light Group's scene library: Scenes with a Scene Default and per-light Light Settings. */
export class KlSceneLibrary extends LitElement {
  @property({ attribute: false }) hass?: HomeAssistant;
  @property({ attribute: false }) group!: LightGroup;
  @property({ attribute: false }) lights: LightInfo[] = [];
  @property({ attribute: false }) issues: ValidationIssue[] = [];
  @property({ attribute: false }) selectedSceneId: string | null = null;

  @state() private _capturing = false;

  /** Preview on lights of the Scene being edited. */
  private _preview = new ScenePreviewController(this);

  protected override updated() {
    this._preview.sync(this.hass, this.group, this._scene);
  }

  private _togglePreview(scene: Scene) {
    if (this._preview.active) this._preview.stop();
    else if (this.hass) this._preview.start(this.hass, this.group, scene);
  }

  private get _scene(): Scene | undefined {
    const scenes = this.group.scenes;
    return (this.selectedSceneId && scenes[this.selectedSceneId]) || Object.values(scenes)[0];
  }

  private _select(sceneId: string | null) {
    fire<SelectionDetail>(this, "selection-changed", { sceneId });
  }

  private _change(fn: (g: LightGroup) => void) {
    fire(this, "group-changed", produce(this.group, fn));
  }

  private _changeScene(sceneId: string, fn: (s: Scene) => void) {
    this._change((g) => fn(g.scenes[sceneId]));
  }

  private _usage(sceneId: string): number {
    return Object.values(this.group.timelines).reduce(
      (n, t) => n + t.keyframes.filter((k) => k.scene_id === sceneId).length,
      0,
    );
  }

  private _add() {
    const names = new Set(Object.values(this.group.scenes).map((s) => s.name));
    let name = "New Scene";
    for (let i = 2; names.has(name); i++) name = `New Scene ${i}`;
    const scene = newScene(name);
    this._change((g) => (g.scenes[scene.id] = scene));
    this._select(scene.id);
  }

  private _duplicate(scene: Scene) {
    const copy: Scene = { ...structuredClone(scene), id: newId(), name: `${scene.name} (copy)` };
    this._change((g) => (g.scenes[copy.id] = copy));
    this._select(copy.id);
  }

  private async _delete(scene: Scene) {
    const used = this._usage(scene.id);
    const ok = await askConfirm(this, {
      heading: `Delete Scene “${scene.name}”?`,
      message: used
        ? `It is used by ${used} keyframe${used === 1 ? "" : "s"}; ${used === 1 ? "it" : "they"} will need another Scene before you can save.`
        : "It is not used by any keyframe.",
      confirmLabel: "Delete",
      danger: true,
    });
    if (!ok) return;
    this._change((g) => delete g.scenes[scene.id]);
    this._select(null);
  }

  private async _capture(scene: Scene) {
    if (!this.hass || !this.group.lights.length) return;
    this._capturing = true;
    try {
      const res = await captureLights(this.hass, this.group.lights);
      const captured = Object.entries(res.lights ?? {});
      this._changeScene(scene.id, (s) => {
        for (const [entityId, setting] of captured) s.lights[entityId] = setting;
      });
      toast(this, `Captured ${captured.length} light${captured.length === 1 ? "" : "s"} into “${scene.name}”`);
    } catch (err) {
      toast(this, `Capture failed: ${errorMessage(err)}`, "error");
    } finally {
      this._capturing = false;
    }
  }

  protected override render() {
    const scenes = Object.values(this.group.scenes);
    const scene = this._scene;
    return html`
      <div class="layout">
        <section class="card list">
          <div class="row list-head">
            <h3>Scenes</h3>
            <span class="spacer"></span>
            <button class="btn" @click=${this._add}>${icon(mdiPlus, 18)} New Scene</button>
          </div>
          ${scenes.length
            ? html`<ul role="listbox" aria-label="Scenes">
                ${scenes.map((s) => {
                  const sceneIssues = this.issues.filter((i) => i.scene_id === s.id);
                  const used = this._usage(s.id);
                  return html`<li>
                    <button
                      role="option"
                      aria-selected=${s.id === scene?.id}
                      class="scene-item"
                      @click=${() => this._select(s.id)}
                    >
                      <span class="swatches" aria-hidden="true">${this._swatches(s)}</span>
                      <span class="scene-text">
                        <span class="scene-name">${s.name || "Unnamed Scene"}</span>
                        <span class="small muted">${used ? `${used} keyframe${used === 1 ? "" : "s"}` : "Not used"}</span>
                      </span>
                      ${sceneIssues.length
                        ? html`<span class="icon-wrap ${sceneIssues.some(isError) ? "error" : "warning"}">
                            ${icon(sceneIssues.some(isError) ? mdiAlertCircle : mdiAlert, 18)}
                          </span>`
                        : nothing}
                    </button>
                  </li>`;
                })}
              </ul>`
            : html`<div class="empty">No Scenes yet.</div>`}
        </section>
        ${scene ? this._renderScene(scene) : html`<section class="card empty">Create a Scene to give your lights values.</section>`}
      </div>
    `;
  }

  private _swatches(scene: Scene) {
    const ids = this.group.lights.slice(0, 6);
    if (!ids.length) {
      const rgb = previewRgb(scene.default ?? emptySetting());
      return html`<span class="swatch ${rgb ? "" : "off"}" style=${rgb ? `background:${cssRgb(rgb)}` : ""}></span>`;
    }
    return ids.map((id) => {
      const caps = capabilitiesFor(id, this.lights);
      const rgb = previewRgb(mergeSetting(scene.default, scene.lights[id]), caps);
      return html`<span class="swatch ${rgb ? "" : "off"}" style=${rgb ? `background:${cssRgb(rgb)}` : ""}></span>`;
    });
  }

  private _renderScene(scene: Scene) {
    const memberCaps = this.group.lights.map((id) => capabilitiesFor(id, this.lights));
    const union = unionCapabilities(memberCaps);
    const sceneIssues = this.issues.filter((i) => i.scene_id === scene.id);
    return html`
      <div class="stack detail">
        <section class="card stack">
          <div class="row">
            <label class="field grow">
              <span class="label">Scene name</span>
              <input
                type="text"
                .value=${scene.name}
                @input=${(e: Event) => this._changeScene(scene.id, (s) => (s.name = (e.target as HTMLInputElement).value))}
              />
            </label>
          </div>
          <div class="row">
            <button
              class="btn"
              @click=${() => this._capture(scene)}
              ?disabled=${this._capturing || !this.group.lights.length || !this.hass}
              title="Copy the current state of the group’s lights into this Scene"
            >
              ${icon(mdiCamera, 18)} ${this._capturing ? "Capturing…" : "Capture"}
            </button>
            <button class="btn" @click=${() => this._duplicate(scene)}>${icon(mdiCopy, 18)} Duplicate</button>
            <button
              class="btn ${this._preview.active ? "primary" : ""}"
              role="switch"
              aria-checked=${this._preview.active}
              ?disabled=${!this.hass || !this.group.lights.length}
              title="Show this Scene on the group’s real lights while you edit it"
              @click=${() => this._togglePreview(scene)}
            >
              ${icon(mdiLightbulb, 18)} Preview on lights
            </button>
            <span class="spacer"></span>
            <button class="btn danger" @click=${() => this._delete(scene)}>${icon(mdiDelete, 18)} Delete</button>
          </div>
          ${this._preview.active
            ? html`<div class="previewing" role="status">
                <span class="dot" aria-hidden="true"></span>
                <span><strong>Previewing on lights</strong> — the group’s lights show this Scene as you edit it. The Timeline takes over again when you stop.</span>
              </div>`
            : nothing}
          ${sceneIssues.map(
            (i) => html`<div class="issue ${isError(i) ? "error" : "warning"}">
              ${icon(isError(i) ? mdiAlertCircle : mdiAlert, 18)}<span>${i.message}</span>
            </div>`,
          )}
        </section>

        <section class="card stack">
          <div>
            <h3>Scene Default</h3>
            <p class="muted small">Applies to all lights in the Scene; a light’s own Light Setting overrides it.</p>
          </div>
          <kl-light-setting-editor
            mode="default"
            .value=${scene.default ?? { ...emptySetting(), on: true }}
            .capabilities=${union}
            @value-changed=${(e: CustomEvent<LightSetting>) => this._changeScene(scene.id, (s) => (s.default = e.detail))}
          ></kl-light-setting-editor>
        </section>

        <section class="card stack">
          <h3>Light Settings</h3>
          ${this.group.lights.length
            ? html`<ul class="lights" role="list">
                ${this.group.lights.map((id) => this._renderLight(scene, id))}
              </ul>`
            : html`<p class="muted">Add lights to this Light Group in Settings.</p>`}
        </section>
      </div>
    `;
  }

  private _renderLight(scene: Scene, entityId: string) {
    const info = this.lights.find((l) => l.entity_id === entityId);
    const caps = capabilitiesFor(entityId, this.lights);
    const override = scene.lights[entityId];
    const merged = limitToCapabilities(mergeSetting(scene.default, override), caps);
    const rgb = previewRgb(merged, caps);
    const lightIssues = this.issues.filter((i) => i.scene_id === scene.id && i.entity_id === entityId);
    return html`<li class="light">
      <div class="row light-head">
        <span class="swatch ${rgb ? "" : "off"}" style=${rgb ? `background:${cssRgb(rgb)}` : ""} aria-hidden="true"></span>
        <span class="light-text">
          <span class="light-name">${info?.name ?? entityId}</span>
          <span class="small muted">${override ? "Own Light Setting" : "Scene Default"} · ${describeSetting(merged)}</span>
        </span>
        <span class="spacer"></span>
        ${override
          ? html`<button
              class="btn"
              @click=${() => this._changeScene(scene.id, (s) => delete s.lights[entityId])}
              aria-label="Use Scene Default for ${info?.name ?? entityId}"
            >
              Use Scene Default
            </button>`
          : html`<button
              class="btn"
              @click=${() => this._changeScene(scene.id, (s) => (s.lights[entityId] = emptySetting()))}
              aria-label="Customise ${info?.name ?? entityId}"
            >
              Customise
            </button>`}
      </div>
      ${lightIssues.map(
        (i) => html`<div class="issue ${isError(i) ? "error" : "warning"}">
          ${icon(isError(i) ? mdiAlertCircle : mdiAlert, 18)}<span>${i.message}</span>
        </div>`,
      )}
      ${override
        ? html`<kl-light-setting-editor
            class="override"
            mode="override"
            .value=${override}
            .base=${scene.default}
            .capabilities=${caps}
            @value-changed=${(e: CustomEvent<LightSetting>) => this._changeScene(scene.id, (s) => (s.lights[entityId] = e.detail))}
          ></kl-light-setting-editor>`
        : nothing}
    </li>`;
  }

  static override styles = [
    sharedStyles,
    css`
      .layout {
        display: grid;
        grid-template-columns: minmax(220px, 300px) minmax(0, 1fr);
        gap: 16px;
        align-items: start;
      }
      @media (max-width: 760px) {
        .layout {
          grid-template-columns: minmax(0, 1fr);
        }
      }
      p {
        margin: 2px 0 0;
      }
      .list {
        padding: 8px 0;
      }
      .list-head {
        padding: 4px 12px 8px 16px;
      }
      ul {
        list-style: none;
        margin: 0;
        padding: 0;
      }
      .scene-item {
        display: flex;
        align-items: center;
        gap: 12px;
        width: 100%;
        padding: 10px 16px;
        border: none;
        background: none;
        text-align: left;
        cursor: pointer;
        border-left: 3px solid transparent;
      }
      .scene-item:hover {
        background: color-mix(in srgb, var(--kl-primary) 6%, transparent);
      }
      .scene-item[aria-selected="true"] {
        background: color-mix(in srgb, var(--kl-primary) 12%, transparent);
        border-left-color: var(--kl-primary);
      }
      .swatches {
        display: flex;
        flex: none;
      }
      .swatches .swatch {
        width: 16px;
        height: 16px;
        margin-left: -5px;
      }
      .swatches .swatch:first-child {
        margin-left: 0;
      }
      .scene-text,
      .light-text {
        display: flex;
        flex-direction: column;
        min-width: 0;
        flex: 1;
      }
      .scene-name,
      .light-name {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .icon-wrap.error {
        color: var(--kl-error);
      }
      .icon-wrap.warning {
        color: var(--kl-warning);
      }
      .grow {
        flex: 1;
      }
      .lights {
        display: flex;
        flex-direction: column;
      }
      .light {
        display: flex;
        flex-direction: column;
        gap: 8px;
        padding: 12px 0;
        border-top: 1px solid var(--kl-divider);
      }
      .light:first-child {
        border-top: none;
        padding-top: 0;
      }
      .light-head {
        flex-wrap: wrap;
      }
      .light-head .light-text {
        flex: 1 1 160px;
      }
      .previewing {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 8px 12px;
        border-radius: 8px;
        background: color-mix(in srgb, var(--kl-primary) 14%, transparent);
        font-size: 14px;
      }
      .dot {
        flex: none;
        width: 10px;
        height: 10px;
        border-radius: 50%;
        background: var(--kl-error);
        animation: pulse 1.2s ease-in-out infinite;
      }
      @keyframes pulse {
        50% {
          opacity: 0.3;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .dot {
          animation: none;
        }
      }
      .override {
        padding: 12px;
        border-radius: 8px;
        background: color-mix(in srgb, var(--kl-surface) 50%, transparent);
      }
    `,
  ];
}

define("kl-scene-library", KlSceneLibrary);
