/**
 * Preview on lights: shared bookkeeping so a Light Group has at most one
 * Preview at a time (Play day or a Scene preview), plus the Scene preview
 * controllers used by the scene library (one group) and the Whole house bulk
 * edit (several groups at once).
 */

import type { ReactiveController, ReactiveControllerHost } from "lit";

import { errorMessage, previewScene, stopPreview } from "./api";
import type { HomeAssistant, LightGroup, Scene } from "./types";
import { debounce, toast } from "./util";

export interface PreviewOwner {
  /** Another Preview of the same Light Group is starting: stop this one. */
  yieldPreview(): void;
}

const owners = new Map<string, PreviewOwner>();

/** Become the Light Group's only Preview, stopping whichever one was running. */
export function claimPreview(groupId: string, owner: PreviewOwner) {
  const previous = owners.get(groupId);
  owners.set(groupId, owner);
  if (previous && previous !== owner) previous.yieldPreview();
}

export function releasePreview(groupId: string, owner: PreviewOwner) {
  if (owners.get(groupId) === owner) owners.delete(groupId);
}

/** Resend the Scene this often while previewing, well inside the backend's 120 s idle stop. */
const KEEP_ALIVE_MS = 60_000;
const EDIT_DEBOUNCE_MS = 250;

/**
 * Shows the Scene being edited on the real lights while active. Call `sync`
 * after every render with the current draft; it resends on edits (debounced),
 * keeps the Preview alive, and stops when the Scene or Light Group changes or
 * the host disconnects.
 */
export class ScenePreviewController implements ReactiveController, PreviewOwner {
  active = false;
  private _hass?: HomeAssistant;
  private _group?: LightGroup;
  private _scene?: Scene;
  private _sentKey = "";
  private _keepAlive?: number;
  private _sendSoon = debounce(() => void this._send(), EDIT_DEBOUNCE_MS);

  constructor(private host: ReactiveControllerHost & HTMLElement) {
    host.addController(this);
  }

  hostDisconnected() {
    this.stop();
  }

  start(hass: HomeAssistant, group: LightGroup, scene: Scene) {
    if (this.active) this.stop();
    this._hass = hass;
    this._group = group;
    this._scene = scene;
    this.active = true;
    claimPreview(group.id, this);
    void this._send();
    this._keepAlive = window.setInterval(() => void this._send(), KEEP_ALIVE_MS);
    this.host.requestUpdate();
  }

  /** Follow the draft: resend on edits, stop when another Scene or Light Group is shown. */
  sync(hass: HomeAssistant | undefined, group: LightGroup, scene: Scene | undefined) {
    if (!this.active) return;
    if (!hass || !scene || group.id !== this._group?.id || scene.id !== this._scene?.id) {
      this.stop();
      return;
    }
    this._hass = hass;
    this._group = group;
    this._scene = scene;
    if (this._key() !== this._sentKey) this._sendSoon();
  }

  stop() {
    if (!this.active) return;
    const hass = this._hass;
    const groupId = this._group!.id;
    this._cleanup();
    releasePreview(groupId, this);
    if (hass) stopPreview(hass, groupId).catch(() => undefined);
  }

  yieldPreview() {
    // The new Preview takes over the lights; still send stop first so this one is ended cleanly.
    this.stop();
  }

  private _cleanup() {
    this.active = false;
    this._sendSoon.cancel();
    window.clearInterval(this._keepAlive);
    this._keepAlive = undefined;
    this._sentKey = "";
    this.host.requestUpdate();
  }

  private _key() {
    return JSON.stringify([this._scene, this._group?.lights]);
  }

  private async _send() {
    if (!this.active || !this._hass || !this._group || !this._scene) return;
    const group = this._group;
    this._sentKey = this._key();
    try {
      await previewScene(this._hass, group, this._scene);
    } catch (err) {
      if (!this.active || this._group?.id !== group.id) return;
      this.stop();
      toast(this.host, `Preview on lights failed: ${errorMessage(err)}`, "error");
    }
  }
}

/** One Light Group's Scene to show on its lights. */
export interface ScenePreviewEntry {
  group: LightGroup;
  scene: Scene;
}

/**
 * Shows a Scene on the real lights of several Light Groups at once (the Whole
 * house bulk edit): one `preview/scene` per group, resent on changes
 * (debounced) and kept alive. A group whose Preview is taken over by another
 * editor drops out; `stop` (or the host disconnecting) ends all of them.
 */
export class MultiScenePreviewController implements ReactiveController {
  active = false;
  private _hass?: HomeAssistant;
  private _entries = new Map<string, ScenePreviewEntry>();
  private _owners = new Map<string, PreviewOwner>();
  private _sentKeys = new Map<string, string>();
  private _keepAlive?: number;
  private _sendSoon = debounce(() => this._sendChanged(), EDIT_DEBOUNCE_MS);

  constructor(private host: ReactiveControllerHost & HTMLElement) {
    host.addController(this);
  }

  hostDisconnected() {
    this.stop();
  }

  /** Light Groups currently shown on their lights. */
  get groupIds(): string[] {
    return [...this._entries.keys()];
  }

  start(hass: HomeAssistant, entries: ScenePreviewEntry[]) {
    if (this.active) this.stop();
    this.active = true;
    this._hass = hass;
    this.sync(hass, entries);
    if (!this.active) return;
    this._sendSoon.cancel();
    this._sendChanged();
    this._keepAlive = window.setInterval(() => this._sendAll(), KEEP_ALIVE_MS);
    this.host.requestUpdate();
  }

  /** Follow the edits: add and remove groups, resend changed Scenes. */
  sync(hass: HomeAssistant | undefined, entries: ScenePreviewEntry[]) {
    if (!this.active) return;
    if (!hass) {
      this.stop();
      return;
    }
    this._hass = hass;
    const next = new Map(entries.map((e) => [e.group.id, e]));
    for (const id of [...this._entries.keys()]) if (!next.has(id)) this._stopGroup(id, false);
    for (const [id, entry] of next) {
      if (!this._entries.has(id)) {
        const owner: PreviewOwner = { yieldPreview: () => this._stopGroup(id, true) };
        this._owners.set(id, owner);
        claimPreview(id, owner);
      }
      this._entries.set(id, entry);
    }
    if (!this._entries.size) {
      this.stop();
      return;
    }
    if ([...this._entries].some(([id, e]) => this._sentKeys.get(id) !== this._key(e))) this._sendSoon();
  }

  stop() {
    if (!this.active) return;
    for (const id of [...this._entries.keys()]) this._stopGroup(id, false);
    this.active = false;
    this._sendSoon.cancel();
    window.clearInterval(this._keepAlive);
    this._keepAlive = undefined;
    this.host.requestUpdate();
  }

  private _stopGroup(groupId: string, update: boolean) {
    const owner = this._owners.get(groupId);
    this._entries.delete(groupId);
    this._owners.delete(groupId);
    this._sentKeys.delete(groupId);
    if (owner) releasePreview(groupId, owner);
    if (this._hass) stopPreview(this._hass, groupId).catch(() => undefined);
    if (!update) return;
    if (this.active && !this._entries.size) this.stop();
    else this.host.requestUpdate();
  }

  private _key(e: ScenePreviewEntry) {
    return JSON.stringify([e.scene, e.group.lights]);
  }

  private _sendAll() {
    for (const id of this._entries.keys()) void this._send(id);
  }

  private _sendChanged() {
    for (const [id, e] of this._entries) if (this._sentKeys.get(id) !== this._key(e)) void this._send(id);
  }

  private async _send(groupId: string) {
    const entry = this._entries.get(groupId);
    if (!this.active || !this._hass || !entry) return;
    this._sentKeys.set(groupId, this._key(entry));
    try {
      await previewScene(this._hass, entry.group, entry.scene);
    } catch (err) {
      if (!this.active || this._entries.get(groupId) !== entry) return;
      this._stopGroup(groupId, true);
      toast(this.host, `Preview on lights failed for “${entry.group.name}”: ${errorMessage(err)}`, "error");
    }
  }
}
