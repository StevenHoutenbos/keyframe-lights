/**
 * Preview on lights: shared bookkeeping so a Light Group has at most one
 * Preview at a time (Play day or a Scene preview), plus the Scene preview
 * controller used by the scene library.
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
