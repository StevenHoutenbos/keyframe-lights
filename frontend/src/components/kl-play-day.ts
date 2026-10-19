import { LitElement, css, html, nothing, type PropertyValues } from "lit";
import { property, state } from "lit/decorators.js";

import { errorMessage, stopPreview, subscribePlayDay } from "../api";
import { icon, mdiPlay, mdiStop } from "../icons";
import { claimPreview, releasePreview, type PreviewOwner } from "../preview";
import { sharedStyles } from "../styles";
import type { HomeAssistant, LightGroup, PlayEvent, Unsubscribe } from "../types";
import { MINUTES_PER_DAY, define, fire, formatClock, toast } from "../util";

/** Play from 04:00 through to 04:00 the next day. */
const START_MINUTE = 4 * 60;
const DURATION_S = 60;

/**
 * "Play day": plays a Timeline of the draft for one date on the real lights,
 * 24 h in 60 s. Fires `play-minute` with the simulated minute of day (0-1439)
 * while playing and `null` when it ends. The draft is sent once at the start,
 * so later edits don't change a running play.
 */
export class KlPlayDay extends LitElement implements PreviewOwner {
  @property({ attribute: false }) hass?: HomeAssistant;
  @property({ attribute: false }) group!: LightGroup;
  @property({ attribute: false }) timelineId: string | null = null;
  /** "YYYY-MM-DD". */
  @property({ attribute: false }) date = "";

  @state() private _playing = false;
  @state() private _minute: number | null = null;
  @state() private _nextDay = false;

  private _run = 0;
  private _groupId: string | null = null;
  private _unsub: Promise<Unsubscribe> | null = null;

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.stop();
  }

  protected override willUpdate(changed: PropertyValues<this>) {
    if (!this._playing) return;
    if (changed.has("timelineId") || this.group?.id !== this._groupId) {
      this.stop();
    }
  }

  get playing() {
    return this._playing;
  }

  play() {
    if (!this.hass || !this.group || !this.timelineId || !this.date) return;
    if (this._playing) this.stop();
    const hass = this.hass;
    const groupId = this.group.id;
    const run = ++this._run;
    claimPreview(groupId, this);
    this._groupId = groupId;
    this._playing = true;
    this._setMinute(START_MINUTE, false);
    this._unsub = subscribePlayDay(
      hass,
      structuredClone(this.group),
      this.timelineId,
      this.date,
      (ev: PlayEvent) => {
        if (run !== this._run) return;
        if (ev.done) this.stop();
        else this._setMinute(ev.minute, ev.day_offset === 1);
      },
      START_MINUTE,
      DURATION_S,
    );
    this._unsub.catch((err) => {
      if (run !== this._run) return;
      this._unsub = null;
      this.stop();
      toast(this, `Play day failed: ${errorMessage(err)}`, "error");
    });
  }

  stop() {
    if (!this._playing) return;
    this._run++;
    const hass = this.hass;
    const groupId = this._groupId!;
    const unsub = this._unsub;
    this._unsub = null;
    this._playing = false;
    this._groupId = null;
    this._setMinute(null, false);
    unsub?.then((u) => u()).catch(() => undefined);
    releasePreview(groupId, this);
    if (hass) stopPreview(hass, groupId).catch(() => undefined);
  }

  yieldPreview() {
    this.stop();
  }

  private _setMinute(minute: number | null, nextDay: boolean) {
    const m = minute === null ? null : ((Math.round(minute) % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY;
    this._nextDay = nextDay;
    if (m === this._minute) return;
    this._minute = m;
    fire<number | null>(this, "play-minute", m);
  }

  protected override render() {
    const disabled = !this.hass || !this.timelineId || !this.group?.lights.length;
    return html`
      ${this._playing
        ? html`<span class="badge primary live" role="status">
            <span class="dot" aria-hidden="true"></span>
            Previewing on lights${this._minute !== null ? html` · <strong>${formatClock(this._minute)}</strong>` : nothing}${this._nextDay
              ? html` <span class="muted">(next day)</span>`
              : nothing}
          </span>`
        : nothing}
      <button
        class="btn ${this._playing ? "primary" : ""}"
        ?disabled=${!this._playing && disabled}
        title=${this._playing
          ? "Stop the preview; the Timeline takes over the lights again"
          : "Play this Timeline for the chosen date on the real lights, 04:00 to 04:00 in 60 s"}
        @click=${() => (this._playing ? this.stop() : this.play())}
      >
        ${this._playing ? html`${icon(mdiStop, 18)} Stop` : html`${icon(mdiPlay, 18)} Play day`}
      </button>
    `;
  }

  static override styles = [
    sharedStyles,
    css`
      :host {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
        justify-content: flex-end;
      }
      .live strong {
        font-variant-numeric: tabular-nums;
      }
      .dot {
        width: 8px;
        height: 8px;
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
    `,
  ];
}

define("kl-play-day", KlPlayDay);
