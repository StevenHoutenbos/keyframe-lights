/** Showing Manual Change records: source, time, expected vs observed Light Setting. */

import { css, html, nothing, type TemplateResult } from "lit";

import { icon, mdiAccount, mdiCog, mdiRemote, mdiRobot, mdiScriptText } from "./icons";
import type { LightSetting, ManualChangeRecord } from "./types";
import { cssRgb, fire, previewRgb } from "./util";

export const DEVICE_SOURCE_TEXT = "outside Home Assistant (device or app)";

const SOURCE_ICONS: Record<string, string> = {
  user: mdiAccount,
  automation: mdiRobot,
  script: mdiScriptText,
  service: mdiCog,
  device: mdiRemote,
};

const SOURCE_KINDS: Record<string, string> = {
  user: "User",
  automation: "Automation",
  script: "Script",
  service: "Service call",
  device: "Device or app",
};

export const sourceIcon = (source: string | undefined, size = 18) => icon(SOURCE_ICONS[source ?? ""] ?? mdiCog, size);

/** A short name for where a Manual Change came from ("Movie night", "Hue Dimmer Remote"). */
export function sourceShort(rec: ManualChangeRecord): string {
  if (rec.source_name) return rec.source_name;
  if (rec.source === "service" && rec.service) return rec.service;
  if (rec.source === "device") return "Device or app";
  return SOURCE_KINDS[rec.source] ?? "Unknown source";
}

/** Whether the source links to an entity whose more-info dialog is worth opening. */
export const linkableSource = (rec: ManualChangeRecord) =>
  !!rec.source_entity_id && /^(automation|script)\./.test(rec.source_entity_id);

/** Open Home Assistant's more-info dialog for an entity. */
export function openMoreInfo(el: EventTarget, entityId: string) {
  fire(el, "hass-more-info", { entityId });
}

export interface ReleaseHoldDetail {
  groupId: string;
  /** One light under Hold Light; omit for the whole Light Group. */
  entityId?: string;
}

/** Ask the panel root to release a Manual Hold (`hold/release`). */
export function requestRelease(el: EventTarget, detail: ReleaseHoldDetail) {
  fire<ReleaseHoldDetail>(el, "kl-release-hold", detail);
}

/**
 * The source as a line: icon, kind and name (name links to the automation or
 * script's more-info). Device changes read "outside Home Assistant (device or app)".
 */
export function sourceLine(host: EventTarget, rec: ManualChangeRecord, size = 18): TemplateResult {
  const name = rec.source_name;
  const named = linkableSource(rec)
    ? html`<button class="link" @click=${() => openMoreInfo(host, rec.source_entity_id!)} title="Show ${rec.source_entity_id}">
        ${name ?? rec.source_entity_id}
      </button>`
    : name
      ? html`<span>${name}</span>`
      : nothing;
  let text: TemplateResult;
  switch (rec.source) {
    case "device":
      text = html`${named !== nothing ? html`${named} — ` : nothing}${name ? DEVICE_SOURCE_TEXT : `Changed ${DEVICE_SOURCE_TEXT}`}`;
      break;
    case "service":
      text = html`Service call${rec.service ? html` <code>${rec.service}</code>` : nothing}${named !== nothing ? html` · ${named}` : nothing}`;
      break;
    case "user":
      text = html`${named !== nothing ? named : "A user"}<span class="muted"> (user)</span>`;
      break;
    default:
      text = html`${SOURCE_KINDS[rec.source] ?? rec.source}${named !== nothing ? html` · ${named}` : nothing}`;
  }
  return html`<span class="source">${sourceIcon(rec.source, size)}<span>${text}</span></span>`;
}

// --- time -------------------------------------------------------------------------

function parts(date: Date, timeZone: string | undefined, opts: Intl.DateTimeFormatOptions) {
  try {
    return new Intl.DateTimeFormat("en-GB", { ...opts, timeZone }).format(date);
  } catch {
    return new Intl.DateTimeFormat("en-GB", opts).format(date);
  }
}

const dayKey = (date: Date, timeZone: string | undefined) =>
  parts(date, timeZone, { year: "numeric", month: "2-digit", day: "2-digit" });

/** "11:26" or "11:26:03"; prefixed with "18 Oct" when not today. */
export function formatAt(iso: string | undefined, timeZone: string | undefined, seconds = false, now = new Date()): string {
  const date = iso ? new Date(iso) : null;
  if (!date || Number.isNaN(date.getTime())) return "";
  const time = parts(date, timeZone, { hour: "2-digit", minute: "2-digit", ...(seconds ? { second: "2-digit" } : {}), hourCycle: "h23" });
  if (dayKey(date, timeZone) === dayKey(now, timeZone)) return time;
  return `${parts(date, timeZone, { day: "numeric", month: "short" })} ${time}`;
}

/** "just now", "4 min ago", "2 h ago", "3 days ago". */
export function formatAgo(iso: string | undefined, now = Date.now()): string {
  const t = iso ? Date.parse(iso) : NaN;
  if (Number.isNaN(t)) return "";
  const s = Math.max(0, (now - t) / 1000);
  if (s < 60) return "just now";
  const m = Math.floor(s / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} h ago`;
  const d = Math.floor(h / 24);
  return `${d} day${d === 1 ? "" : "s"} ago`;
}

// --- Light Settings ------------------------------------------------------------------

/** "Off", "40% · 2700 K", "80% · colour". */
export function settingText(s: LightSetting | null | undefined): string {
  if (!s) return "—";
  if (s.on === false || s.brightness === 0) return "Off";
  const out: string[] = [];
  if (s.brightness != null) out.push(`${Math.round(s.brightness)}%`);
  if (s.rgb_color) out.push("colour");
  else if (s.color_temp_kelvin != null) out.push(`${Math.round(s.color_temp_kelvin)} K`);
  return out.length ? out.join(" · ") : s.on ? "On" : "—";
}

export function settingSwatch(s: LightSetting | null | undefined): TemplateResult {
  const rgb = s ? previewRgb(s) : null;
  return rgb
    ? html`<span class="swatch" style="background:${cssRgb(rgb)}"></span>`
    : html`<span class="swatch off"></span>`;
}

/** Expected → observed, each as a small swatch with text. */
export function expectedObserved(rec: ManualChangeRecord, labels = true): TemplateResult {
  return html`<span class="eo">
    <span class="eo-item" title="Expected (Timeline)">
      ${settingSwatch(rec.expected)}
      <span>${labels ? html`<span class="muted">Expected </span>` : nothing}${settingText(rec.expected)}</span>
    </span>
    <span class="muted eo-arrow" aria-label="then">→</span>
    <span class="eo-item" title="Observed">
      ${settingSwatch(rec.observed)}
      <span>${labels ? html`<span class="muted">Observed </span>` : nothing}${settingText(rec.observed)}</span>
    </span>
  </span>`;
}

export const manualChangeStyles = css`
  .source {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-width: 0;
  }
  .source .icon {
    color: var(--kl-text-2);
  }
  .link {
    background: none;
    border: none;
    padding: 0;
    color: var(--kl-primary);
    cursor: pointer;
    text-decoration: underline;
    text-underline-offset: 2px;
    font: inherit;
  }
  code {
    font-family: var(--code-font-family, ui-monospace, monospace);
    font-size: 0.92em;
  }
  .eo {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
  }
  .eo-item {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    white-space: nowrap;
  }
  .eo .swatch {
    width: 16px;
    height: 16px;
  }
`;
