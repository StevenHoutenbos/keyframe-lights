/**
 * <keyframe-lights-panel>: the Keyframe Lights sidebar panel.
 *
 * Home Assistant sets `hass`, `narrow`, `route` and `panel`. All state lives in the store; this element is the
 * frame around the pages: header, room tabs, notices and messages. `?page=` and `?room=` open a page directly.
 */
import { css, html, nothing, type PropertyValues } from "lit";
import { property, state } from "lit/decorators.js";

import "./components/controls";
import "./components/kl-house-view";
import "./components/kl-room-editor";
import "./components/kl-settings-page";
import "./components/kl-setup-page";
import { daysLabel } from "./components/kl-timelines";
import { icon, mdiArrowLeft, mdiCalendar, mdiCog, mdiHomeOutline, mdiMenu, mdiPlay, mdiPlus, mdiStop, mdiUndo } from "./icons";
import { store } from "./store";
import { StoreElement } from "./store-element";
import { sharedStyles } from "./styles";
import type { HomeAssistant, PanelInfo, PanelRoute } from "./types";
import { define } from "./util";

/** Below this content width the pages use their phone layout. */
const NARROW_PX = 760;

export class KeyframeLightsPanel extends StoreElement {
  @property({ attribute: false }) hass?: HomeAssistant;
  /** Home Assistant hides its sidebar: show a button to open it. */
  @property({ type: Boolean, reflect: true }) narrow = false;
  @property({ attribute: false }) route?: PanelRoute;
  @property({ attribute: false }) panel?: PanelInfo;

  /** The weekdays of the Timelines are open. */
  @state() private _days = false;
  /** Discard was pressed once. */
  @state() private _sure = false;
  private _ro = new ResizeObserver(([e]) => {
    const narrow = e.contentRect.width < NARROW_PX;
    if (narrow !== store.narrow) store.set({ narrow });
  });
  private _shown = "";
  private _asked = new URLSearchParams(location.search);

  private _onKey = (e: KeyboardEvent) => {
    const el = e.composedPath()[0] as HTMLElement;
    if (!(e.metaKey || e.ctrlKey) || e.shiftKey || e.key !== "z" || !store.dirty) return;
    if (el.matches?.("input[type=text], input[type=number], input[type=time], textarea")) return;
    e.preventDefault();
    store.undo();
  };

  override connectedCallback() {
    super.connectedCallback();
    window.addEventListener("keydown", this._onKey);
    this.addEventListener("kl-scroll-by", this._onScrollBy);
    this._ro.observe(this);
    if (this.hass) store.connect(this.hass);
  }
  override disconnectedCallback() {
    super.disconnectedCallback();
    window.removeEventListener("keydown", this._onKey);
    this.removeEventListener("kl-scroll-by", this._onScrollBy);
    this._ro.disconnect();
    store.disconnect();
  }
  private _onScrollBy = (e: Event) => this.renderRoot.querySelector(".stage")?.scrollBy(0, (e as CustomEvent<number>).detail);

  protected override willUpdate(changed: PropertyValues<this>) {
    if (changed.has("hass") && this.hass && this.isConnected) store.connect(this.hass);
    if (!store.dirty) this._sure = false;
  }
  protected override updated() {
    if (!store.loaded) return;
    if (!this._shown) this._openAsked();
    const at = `${store.page}|${store.groupId}`;
    if (`${at}|${store.narrow}` === this._shown) return;
    if (!this._shown.startsWith(`${at}|`)) this.renderRoot.querySelector(".stage")?.scrollTo(0, 0);
    this._shown = `${at}|${store.narrow}`;
    this.renderRoot.querySelector('nav [aria-current="page"]')?.scrollIntoView({ block: "nearest", inline: "nearest" });
    const u = new URL(location.href);
    u.searchParams.set("page", store.page);
    if (store.groupId) u.searchParams.set("room", store.groupId);
    history.replaceState(history.state, "", u);
  }
  /** The page in the address, once the groups are known. */
  private _openAsked() {
    const room = this._asked.get("room");
    const page = this._asked.get("page");
    if (store.page === "setup") return;
    if (page === "setup") store.go("setup");
    else if (room && store.config.groups[room] && (page === "room" || page === "settings")) {
      store.openRoom(room);
      if (page === "settings") store.go("settings");
    }
  }

  private _tools() {
    const timelines = Object.values(store.group.timelines);
    const inRoom = store.page === "room";
    return html`<div class="tools">
      ${inRoom
        ? html`${timelines.length > 1
              ? html`<div class="segmented" role="group" aria-label="Timeline being edited">${timelines.map((t) => html`<button aria-pressed=${t.id === store.timelineId} @click=${() => store.editTimeline(t.id)}>${t.name} <span class="small">${daysLabel(t)}</span></button>`)}</div>`
              : nothing}
            <button class="btn" aria-expanded=${this._days} @click=${() => (this._days = !this._days)}>${icon(mdiCalendar, 18)}${timelines.length > 1 ? "Days" : daysLabel(timelines[0])}</button>`
        : html`<button class="btn" @click=${() => store.go("setup")}>${icon(mdiPlus, 18)}New Light Group</button>`}
      <span class="spacer"></span>
      ${inRoom ? html`<button class="btn" title="Add keyframe" aria-label="Add keyframe" @click=${() => store.addNext()}>${icon(mdiPlus, 18)}${store.narrow ? nothing : "Add keyframe"}</button>` : nothing}
      <kl-day-picker></kl-day-picker>
      ${inRoom ? html`<button class="btn" title="Play this day on the real lights, in one minute" aria-label=${store.playing ? "Stop" : "Play day"} @click=${() => store.togglePlay()}>${icon(store.playing ? mdiStop : mdiPlay, 18)}${store.narrow ? nothing : store.playing ? "Stop" : "Play day"}</button>` : nothing}
    </div>
    ${inRoom && this._days ? html`<section class="card rise"><kl-timelines></kl-timelines></section>` : nothing}`;
  }
  private _notes() {
    const time = (iso: string) => new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: store.location.time_zone }).format(new Date(iso));
    return html`${store.holdsOf(store.groupId).map((h) => html`<div class="note"><p><strong>Manual Hold.</strong> ${h.text}${h.until ? ` Back to the Timeline at ${time(h.until)}.` : ""}</p><button class="btn" @click=${() => store.release(store.groupId, h.entityId)}>Release</button></div>`)}
      ${store.onLights ? html`<div class="note blue"><p>The lights now show ${store.scene.name}.</p><button class="btn" @click=${() => store.set({ onLights: false })}>Back to the Timeline</button></div>` : nothing}
      ${store.playing ? html`<div class="note blue"><p>Playing this day on the lights.</p><button class="btn" @click=${() => store.stop()}>Stop</button></div>` : nothing}`;
  }
  private _nav() {
    const p = store.page;
    if (p !== "house" && p !== "room") return nothing;
    const base = location.pathname;
    const tab = (href: string, on: boolean, go: () => void, body: unknown) => html`<a href=${href} aria-current=${on ? "page" : "false"} @click=${(e: MouseEvent) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        go();
      }}>${body}</a>`;
    return html`<nav aria-label="Rooms">${tab(`${base}?page=house`, p === "house", () => store.go("house"), html`${icon(mdiHomeOutline, 18)}Whole house`)}
      ${Object.values(store.config.groups).map((g) => tab(`${base}?page=room&room=${g.id}`, p === "room" && g.id === store.groupId, () => store.openRoom(g.id), g.name))}</nav>`;
  }
  private _saveButtons() {
    if (!store.dirty) return nothing;
    return html`<button class="icon-btn" aria-label="Undo" title="Undo" ?disabled=${!store.canUndo || store.saving} @click=${() => store.undo()}>${icon(mdiUndo)}</button>
      <button class="btn" ?disabled=${store.saving} @blur=${() => (this._sure = false)} @click=${() => { if (this._sure) store.discard(); this._sure = !this._sure; }}>${this._sure ? "Discard all?" : "Discard"}</button>
      <button class="btn save" ?disabled=${store.saving} @click=${() => store.save()}>${store.saving ? "Saving…" : "Save"}</button>`;
  }
  private _page() {
    if (store.loadError)
      return html`<section class="card stack"><h2>Could not load Keyframe Lights</h2><p class="muted" style="margin:0">${store.loadError}</p>
        <div><button class="btn" @click=${() => store.load()}>Try again</button></div></section>`;
    if (!store.loaded) return html`<div class="empty" role="status">Loading…</div>`;
    switch (store.page) {
      case "house":
        return html`${this._tools()}<kl-house-view></kl-house-view>`;
      case "room":
        return html`${this._notes()}${this._tools()}<kl-room-editor></kl-room-editor>`;
      case "settings":
        return html`<kl-settings-page></kl-settings-page>`;
      case "setup":
        return html`<kl-setup-page></kl-setup-page>`;
    }
  }
  protected override render() {
    const ready = store.loaded && !store.loadError;
    const p = store.page;
    const tabs = ready && (p === "house" || p === "room");
    const title = !ready || !store.group ? "Keyframe Lights" : p === "room" ? store.group.name : p === "settings" ? `${store.group.name} settings` : "Keyframe Lights";
    return html`<div class="stage ${store.narrow ? "narrow" : ""}">
        <header>
          ${this.narrow
            ? html`<button class="icon-btn lead" aria-label="Open sidebar" @click=${() => this.dispatchEvent(new Event("hass-toggle-menu", { bubbles: true, composed: true }))}>${icon(mdiMenu)}</button>`
            : nothing}
          ${ready && p === "settings" ? html`<button class="icon-btn lead" aria-label="Back to ${store.group.name}" @click=${() => store.go("room")}>${icon(mdiArrowLeft)}</button>` : nothing}
          ${tabs && !store.narrow ? this._nav() : html`<h1 class="ellipsis">${title}</h1>`}
          ${ready ? this._saveButtons() : nothing}
          ${ready && p === "room" ? html`<button class="icon-btn" aria-label="Settings of ${store.group.name}" title="Settings" @click=${() => store.go("settings")}>${icon(mdiCog)}</button>` : nothing}
        </header>
        ${tabs && store.narrow ? this._nav() : nothing}
        <main>${this._page()}</main>
      </div>
      <div class="toasts" role="status" aria-live="polite">${store.message ? html`<div class="toast">${store.message}</div>` : nothing}</div>`;
  }

  static override styles = [
    sharedStyles,
    css`
      :host { display: block; height: 100%; background: var(--kl-bg); -webkit-font-smoothing: antialiased; }
      .stage { height: 100%; overflow: hidden auto; }
      header { position: sticky; top: 0; z-index: 5; display: flex; align-items: center; gap: 8px; height: var(--header-height, 56px); box-sizing: content-box; padding: env(safe-area-inset-top) 12px 0 20px; }
      header .lead { margin-left: -12px; }
      header, nav { background: var(--app-header-background-color, var(--kl-primary)); color: var(--app-header-text-color, var(--kl-on-primary)); }
      .narrow header { padding-left: 16px; }
      header h1 { font-size: 20px; font-weight: 500; margin: 0; flex: 1; min-width: 0; }
      header .icon-btn { color: inherit; }
      header .btn { background: rgb(255 255 255 / 0.16); color: inherit; }
      header .btn:hover:not(:disabled), header .icon-btn:hover:not(:disabled) { background: rgb(255 255 255 / 0.26); color: inherit; }
      header .btn.save, header .btn.save:hover:not(:disabled) { background: #fff; color: #0b3b52; }
      header :focus-visible, nav :focus-visible { outline-color: currentColor; outline-offset: -3px; }
      nav { display: flex; gap: 4px; overflow-x: auto; scrollbar-width: none; flex: 1; min-width: 0; align-self: stretch; }
      header nav { margin-left: -12px; }
      .narrow nav { padding: 0 4px; }
      nav a { position: relative; flex: none; display: flex; align-items: center; gap: 6px; min-height: 44px; padding: 0 12px; text-decoration: none; color: inherit; font-weight: 500; opacity: 0.8; border-radius: var(--r); }
      nav a:hover, nav a[aria-current="page"] { opacity: 1; }
      nav a::after { content: ""; position: absolute; left: 12px; right: 12px; bottom: 0; height: 3px; border-radius: 3px 3px 0 0; }
      nav a[aria-current="page"]::after { background: currentColor; }
      main { max-width: 1200px; margin: 0 auto; padding: 20px 20px calc(20px + env(safe-area-inset-bottom)); display: flex; flex-direction: column; gap: 16px; }
      .narrow main { padding: 12px 12px calc(12px + env(safe-area-inset-bottom)); gap: 12px; }
      .tools { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
      .tools .small { color: var(--kl-text-2); margin-left: 4px; }
      .note { display: flex; align-items: center; gap: 8px 12px; padding: 8px 8px 8px 16px; border-radius: var(--kl-radius); background: color-mix(in srgb, var(--kl-warning) 16%, transparent); }
      .note p { margin: 0; flex: 1; min-width: 0; }
      .note.blue { background: var(--tint); }
      .toasts { position: fixed; z-index: 21; bottom: calc(16px + env(safe-area-inset-bottom)); left: 0; right: 0; display: grid; place-items: center; pointer-events: none; padding: 0 16px; }
      .toast { background: #323232; color: #fff; padding: 12px 16px; border-radius: var(--r); box-shadow: 0 4px 16px rgb(0 0 0 / 0.3); }
    `,
  ];
}

define("keyframe-lights-panel", KeyframeLightsPanel);

declare global {
  interface HTMLElementTagNameMap {
    "keyframe-lights-panel": KeyframeLightsPanel;
  }
}
