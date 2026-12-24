import { css } from "lit";

/**
 * Shared styles. Everything is expressed in Home Assistant theme variables
 * (with fallbacks), so the panel follows the active light/dark theme without
 * depending on HA's own ha-* elements.
 */
export const sharedStyles = css`
  :host {
    --kl-primary: var(--primary-color, #03a9f4);
    --kl-on-primary: var(--text-primary-color, #fff);
    --kl-bg: var(--primary-background-color, #fafafa);
    --kl-card: var(--card-background-color, var(--ha-card-background, #fff));
    --kl-surface: var(--secondary-background-color, #e5e5e5);
    --kl-text: var(--primary-text-color, #212121);
    --kl-text-2: var(--secondary-text-color, #727272);
    --kl-disabled: var(--disabled-text-color, #bdbdbd);
    --kl-divider: var(--divider-color, rgba(0, 0, 0, 0.12));
    --kl-error: var(--error-color, #db4437);
    --kl-warning: var(--warning-color, #ffa600);
    --kl-success: var(--success-color, #43a047);
    --kl-radius: var(--ha-card-border-radius, 12px);
    --kl-shadow: var(--ha-card-box-shadow, none);
    --kl-gutter: 16px;
    color: var(--kl-text);
    font-family: var(--paper-font-body1_-_font-family, var(--ha-font-family-body, Roboto, system-ui, sans-serif));
    font-size: 14px;
    line-height: 1.45;
  }

  * {
    box-sizing: border-box;
  }

  [hidden] {
    display: none !important;
  }

  h2,
  h3,
  h4 {
    margin: 0;
    font-weight: 500;
  }
  h2 {
    font-size: 18px;
  }
  h3 {
    font-size: 16px;
  }
  h4 {
    font-size: 14px;
  }

  .card {
    background: var(--kl-card);
    border-radius: var(--kl-radius);
    box-shadow: var(--kl-shadow);
    border: 1px solid var(--ha-card-border-color, var(--kl-divider));
    padding: 16px;
    min-width: 0;
  }

  .muted {
    color: var(--kl-text-2);
  }
  .small {
    font-size: 12px;
  }

  .row {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
    min-width: 0;
  }
  .spacer {
    flex: 1 1 auto;
  }
  .stack {
    display: flex;
    flex-direction: column;
    gap: 12px;
    min-width: 0;
  }

  /* --- buttons --- */
  button {
    font: inherit;
    color: inherit;
  }
  .btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    min-height: 36px;
    padding: 0 14px;
    border-radius: 18px;
    border: 1px solid var(--kl-divider);
    background: transparent;
    color: var(--kl-primary);
    font-weight: 500;
    cursor: pointer;
    white-space: nowrap;
    transition: background-color 0.15s;
  }
  .btn:hover:not(:disabled) {
    background: color-mix(in srgb, var(--kl-primary) 10%, transparent);
  }
  .btn.primary {
    background: var(--kl-primary);
    color: var(--kl-on-primary);
    border-color: var(--kl-primary);
  }
  .btn.primary:hover:not(:disabled) {
    background: color-mix(in srgb, var(--kl-primary) 85%, black);
  }
  .btn.danger {
    color: var(--kl-error);
  }
  .btn.danger.primary {
    background: var(--kl-error);
    border-color: var(--kl-error);
    color: #fff;
  }
  .btn:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }
  .icon-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 40px;
    height: 40px;
    padding: 0;
    border: none;
    border-radius: 50%;
    background: transparent;
    color: inherit;
    cursor: pointer;
    flex: none;
  }
  .icon-btn:hover:not(:disabled) {
    background: color-mix(in srgb, currentColor 10%, transparent);
  }
  .icon-btn:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
  .icon {
    display: block;
    flex: none;
  }

  :focus-visible {
    outline: 2px solid var(--kl-primary);
    outline-offset: 2px;
  }

  /* --- form fields --- */
  label.field,
  .field {
    display: flex;
    flex-direction: column;
    gap: 4px;
    min-width: 0;
  }
  .field > .label,
  .label {
    font-size: 12px;
    color: var(--kl-text-2);
    font-weight: 500;
  }
  input[type="text"],
  input[type="number"],
  input[type="time"],
  select {
    font: inherit;
    color: var(--kl-text);
    background: var(--kl-surface);
    border: 1px solid transparent;
    border-bottom: 1px solid var(--kl-text-2);
    border-radius: 4px 4px 0 0;
    min-height: 40px;
    padding: 6px 10px;
    min-width: 0;
    width: 100%;
  }
  input[type="time"] {
    color-scheme: light dark;
  }
  select {
    cursor: pointer;
  }
  input:focus,
  select:focus {
    outline: none;
    border-bottom: 2px solid var(--kl-primary);
  }
  input[aria-invalid="true"] {
    border-bottom-color: var(--kl-error);
  }
  input[type="range"] {
    width: 100%;
    accent-color: var(--kl-primary);
    margin: 8px 0;
    cursor: pointer;
  }
  input[type="checkbox"],
  input[type="radio"] {
    accent-color: var(--kl-primary);
    width: 18px;
    height: 18px;
    margin: 0;
    cursor: pointer;
    flex: none;
  }
  input[type="color"] {
    width: 56px;
    height: 36px;
    padding: 2px;
    border: 1px solid var(--kl-divider);
    border-radius: 6px;
    background: var(--kl-surface);
    cursor: pointer;
  }
  .check {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    cursor: pointer;
    padding: 6px 0;
  }
  .check .text {
    display: flex;
    flex-direction: column;
  }

  /* --- segmented control --- */
  .segmented {
    display: inline-flex;
    align-self: flex-start;
    flex-wrap: wrap;
    border: 1px solid var(--kl-divider);
    border-radius: 18px;
    overflow: hidden;
    max-width: 100%;
  }
  .segmented button {
    border: none;
    background: transparent;
    padding: 0 12px;
    min-height: 34px;
    cursor: pointer;
    color: var(--kl-text);
    border-right: 1px solid var(--kl-divider);
  }
  .segmented button:last-child {
    border-right: none;
  }
  .segmented button[aria-pressed="true"] {
    background: color-mix(in srgb, var(--kl-primary) 18%, transparent);
    color: var(--kl-primary);
    font-weight: 500;
  }
  .segmented button:disabled {
    color: var(--kl-disabled);
    cursor: not-allowed;
  }

  /* --- chips & badges --- */
  .badge {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-size: 12px;
    line-height: 1;
    padding: 4px 8px;
    border-radius: 10px;
    background: var(--kl-surface);
    color: var(--kl-text-2);
    white-space: nowrap;
  }
  .badge.on {
    background: color-mix(in srgb, var(--kl-success) 20%, transparent);
    color: var(--kl-text);
  }
  .badge.warn {
    background: color-mix(in srgb, var(--kl-warning) 22%, transparent);
    color: var(--kl-text);
  }
  .badge.error {
    background: color-mix(in srgb, var(--kl-error) 20%, transparent);
    color: var(--kl-text);
  }
  .badge.primary {
    background: color-mix(in srgb, var(--kl-primary) 18%, transparent);
    color: var(--kl-text);
  }

  .swatch {
    width: 20px;
    height: 20px;
    border-radius: 50%;
    border: 1px solid var(--kl-divider);
    flex: none;
    background: var(--kl-surface);
  }
  .swatch.off {
    background: repeating-linear-gradient(45deg, var(--kl-surface) 0 3px, var(--kl-card) 3px 6px);
  }

  .issue {
    display: flex;
    gap: 8px;
    align-items: flex-start;
    padding: 8px 10px;
    border-radius: 8px;
    font-size: 13px;
  }
  .issue.error {
    background: color-mix(in srgb, var(--kl-error) 12%, transparent);
  }
  .issue.error .icon {
    color: var(--kl-error);
  }
  .issue.warning {
    background: color-mix(in srgb, var(--kl-warning) 14%, transparent);
  }
  .issue.warning .icon {
    color: var(--kl-warning);
  }

  .empty {
    padding: 24px 16px;
    text-align: center;
    color: var(--kl-text-2);
  }

  .visually-hidden {
    position: absolute !important;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
  }

  /* --- one look for every control ---
   * Every control is 40 px high with one radius, and neutral by default. The accent colour only marks what is
   * selected, the one main action and text links; the lights supply the rest of the colour. */
  :host {
    --r: 10px;
    --fill: color-mix(in srgb, var(--kl-text) 7%, transparent);
    --fill-2: color-mix(in srgb, var(--kl-text) 13%, transparent);
    /* The theme's accent, deep enough for white text; and mixed with the text colour, so links read on any theme. */
    --accent: color-mix(in srgb, var(--kl-primary) 72%, black);
    --link: color-mix(in srgb, var(--kl-primary) 65%, var(--kl-text));
    --tint: color-mix(in srgb, var(--kl-primary) 16%, transparent);
    --night: #17161a;
    -webkit-tap-highlight-color: transparent;
  }
  button, select, a, input { touch-action: manipulation; }
  h2 { font-size: 20px; }
  h2, h3 { text-wrap: balance; }
  .card { padding: 20px; }
  .ellipsis { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

  .btn { min-height: 40px; border: 0; border-radius: var(--r); background: var(--fill); color: var(--kl-text); }
  .btn:hover:not(:disabled) { background: var(--fill-2); }
  .btn[aria-pressed="true"], .btn[aria-expanded="true"] { background: var(--tint); }
  .btn.primary { background: var(--accent); color: #fff; }
  .btn.primary:hover:not(:disabled) { background: color-mix(in srgb, var(--accent) 88%, black); }
  .btn.danger.primary:hover:not(:disabled) { background: color-mix(in srgb, var(--kl-error) 85%, black); }
  .icon-btn { border-radius: var(--r); color: var(--kl-text-2); transition: background-color 0.15s; }
  .icon-btn:hover:not(:disabled) { background: var(--fill); color: var(--kl-text); }
  .icon-btn[aria-pressed="true"] { background: var(--tint); color: var(--kl-text); }
  .icon-btn.danger:hover:not(:disabled) { color: var(--kl-error); }
  .link { border: 0; background: none; padding: 4px 0; color: var(--link); font-weight: 500; cursor: pointer; }
  .link:hover { text-decoration: underline; }

  .segmented { border: 0; border-radius: var(--r); background: var(--fill); padding: 3px; gap: 2px; flex-wrap: nowrap; }
  .segmented button { flex: 1; border: 0; border-radius: 7px; min-height: 34px; padding: 0 14px; white-space: nowrap; color: var(--kl-text-2); transition: background-color 0.15s; }
  .segmented button:hover { color: var(--kl-text); }
  .segmented button[aria-pressed="true"] { background: color-mix(in srgb, white 14%, var(--kl-card)); color: var(--kl-text); box-shadow: 0 1px 3px rgb(0 0 0 / 0.2); }

  .field, label.field { gap: 6px; }
  input[type="number"] { appearance: textfield; font-variant-numeric: tabular-nums; }
  input[type="number"]::-webkit-inner-spin-button { appearance: none; }
  input[type="text"], input[type="number"], input[type="time"], select { background-color: var(--fill); border: 0; border-radius: var(--r); padding: 0 12px; height: 40px; }
  input[type="text"]:hover, input[type="number"]:hover, input[type="time"]:hover, select:hover { background-color: var(--fill-2); }
  input:focus, select:focus { border: 0; }
  input:focus-visible, select:focus-visible { outline: 2px solid var(--kl-primary); outline-offset: 1px; }
  /* Safari on iPhone sizes its own time control past the field; without its appearance it behaves like the others. */
  input[type="time"] { appearance: none; -webkit-appearance: none; box-sizing: border-box; display: inline-flex; align-items: center; max-width: 100%; color-scheme: inherit; font-variant-numeric: tabular-nums; }
  input[type="time"]::-webkit-date-and-time-value { text-align: left; margin: 0; }
  /* Below 16px, Safari on iPhone zooms the page in when a field gets focus. */
  @media (pointer: coarse) { input[type="text"], input[type="number"], input[type="time"], select { font-size: 16px; } }
  input[type="time"]::-webkit-calendar-picker-indicator { opacity: 0.5; margin-inline-start: 0; }
  select {
    appearance: none; padding-right: 32px; text-overflow: ellipsis;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' fill='none' stroke='%23888' stroke-width='2'%3E%3Cpath d='M1 1l5 5 5-5'/%3E%3C/svg%3E");
    background-repeat: no-repeat; background-position: right 12px center;
  }
  option { background: var(--kl-card); color: var(--kl-text); }
  input[type="range"] { appearance: none; height: 24px; margin: 0; background: linear-gradient(var(--fill-2), var(--fill-2)) center / 100% 4px no-repeat; }
  input[type="range"]::-webkit-slider-thumb { appearance: none; width: 20px; height: 20px; border-radius: 50%; background: var(--accent); border: 3px solid var(--kl-card); box-shadow: 0 0 0 1px var(--fill-2); }
  input[type="range"]::-moz-range-thumb { width: 14px; height: 14px; border-radius: 50%; background: var(--accent); border: 3px solid var(--kl-card); }
  input[type="checkbox"], input[type="radio"] { accent-color: var(--accent); }
  .pill, .pt { -webkit-touch-callout: none; user-select: none; -webkit-user-select: none; }
  /* Held by a finger: lifted, with its time above the fingertip. */
  .pill.held { z-index: 3; box-shadow: 0 0 0 4px var(--tint), 0 6px 16px rgb(0 0 0 / 0.35); }
  .pill.held::before { content: attr(data-time); position: absolute; bottom: calc(100% + 14px); left: 50%; transform: translateX(-50%); padding: 6px 12px; border-radius: var(--r); background: var(--accent); color: #fff; font-size: 18px; font-weight: 500; line-height: 1.2; font-variant-numeric: tabular-nums; pointer-events: none; }
  .issue { border-radius: var(--r); padding: 8px 8px 8px 14px; align-items: center; font-size: 14px; }

  @keyframes rise { from { opacity: 0; transform: translateY(8px); } }
  .rise { animation: rise 0.18s ease-out; }
  @media (prefers-reduced-motion: reduce) { *, *::before { animation: none !important; transition: none !important; } }
`;
