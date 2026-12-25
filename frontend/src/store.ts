/**
 * The panel's state: the saved Config, the edited copy of it, what is selected, and the live status.
 *
 * Edits go into `config`; nothing reaches Home Assistant before `save()`. Groups that did not change keep their
 * identity, so "changed" is a reference comparison with `saved`. The store outlives the panel element: leaving
 * the panel for another page and coming back keeps unsaved changes.
 */
import {
  captureLights,
  deleteGroup,
  errorCode,
  errorMessage,
  evaluateTimeline,
  fetchConfig,
  fetchLights,
  previewScene,
  releaseHold,
  saveGroup,
  selectTimeline,
  stopPreview,
  subscribePlayDay,
  subscribeStatus,
  validateGroup,
} from "./api";
import { newClockKeyframe, newGroup, newScene, newSolarKeyframe } from "./defaults";
import { evaluate, solarTime } from "./engine";
import type {
  Capabilities,
  Config,
  DisplaySetting,
  EvaluateResponse,
  HomeAssistant,
  Keyframe,
  LightGroup,
  LightInfo,
  LightSetting,
  Location,
  RGB,
  Scene,
  StatusMap,
  SunEventKind,
  SunSpec,
  Timeline,
  Unsubscribe,
  ValidationIssue,
} from "./types";
import {
  clone,
  dateFromDayOfYear,
  daysInYear,
  debounce,
  emptySetting,
  formatClock,
  isError,
  limitToCapabilities,
  mergeSetting,
  NO_CAPABILITIES,
  newId,
  nowInZone,
  parseClock,
  unionCapabilities,
  weekdayOf,
} from "./util";

export const STEP = 5;
/** Stands for the Scene Default wherever a light's entity_id is expected. */
export const ALL = "__all__";
export type LightRef = string;

export const lightName = (id: string) => store.lights.find((l) => l.entity_id === id)?.name ?? id;
export const capsOf = (id: string): Capabilities => store.lights.find((l) => l.entity_id === id)?.capabilities ?? NO_CAPABILITIES;

const OFF: DisplaySetting = { on: false, brightness: null, color_temp_kelvin: null, rgb_color: null, display_rgb: [0, 0, 0] };
/** Resend a shown Scene this often; the backend stops showing it after 120 s without a call. */
const KEEP_ALIVE_MS = 60_000;
const PLAY_SECONDS = 60;

/**
 * What a keyframe's time is tied to: its clock time, or its Sun Event (with elevation and direction for a sun
 * elevation) plus offset. Compression, Clamp Window and Scene are not part of it.
 */
export function anchorKey(kf: Keyframe): string {
  const s = kf.sun;
  if (!s) return `clock ${parseClock(kf.clock_time)}`;
  const event = s.event === "elevation" ? `elevation ${s.elevation ?? 0} ${s.direction ?? "rising"}` : s.event;
  return `solar ${event} ${Math.round(s.offset_minutes ?? 0)}`;
}

/** `${group id}|${keyframe id}` */
export type Key = string;
export const keyOf = (groupId: string, kfId: string): Key => `${groupId}|${kfId}`;

const GESTURES = ["pointerdown", "click", "keydown", "change"];

export class Store extends EventTarget {
  hass?: HomeAssistant;
  config: Config = { version: 1, groups: {} };
  saved: Config = this.config;
  lights: LightInfo[] = [];
  location: Location = { latitude: 0, longitude: 0, elevation_m: 0, time_zone: "UTC" };
  status: StatusMap = {};
  /** Validation of the edited Light Groups, by group id. */
  issues: Record<string, ValidationIssue[]> = {};
  loaded = false;
  loadError = "";
  saving = false;
  groupId = "";
  timelineId = "";
  kfId = "";
  narrow = false;
  now = nowInZone(undefined);
  date = this.now.date;
  minute = this.now.minute;
  playing = false;
  page: "house" | "room" | "settings" | "setup" = "house";
  /** Keyframes selected in the Whole house view. */
  picked = new Set<Key>();
  message = "";
  /** The real lights show the selected keyframe's Scene. */
  onLights = false;
  private past: Config[] = [];
  private gesture = 0;
  private lastEdit = -1;
  private cache = new WeakMap<Timeline, { key: string; group: LightGroup; res: EvaluateResponse }>();
  private connection?: HomeAssistant["connection"];
  private unsubStatus?: Promise<Unsubscribe>;
  private unsubPlay?: Promise<Unsubscribe>;
  private clock?: ReturnType<typeof setInterval>;
  private pending = new Map<Timeline, LightGroup>();
  /** Group whose lights show a Scene now, what was last sent, and the keep-alive timer. */
  private shownOn?: { groupId: string; key: string; timer: ReturnType<typeof setInterval> };

  // --- Home Assistant ---

  /** Every new gesture is a new undo step. */
  private onGesture = (e: Event) => void ((e as KeyboardEvent).repeat || this.gesture++);

  /** The panel is on screen. */
  connect(hass: HomeAssistant) {
    this.hass = hass;
    if (this.connection === hass.connection) return;
    this.disconnect();
    this.connection = hass.connection;
    for (const type of GESTURES) window.addEventListener(type, this.onGesture, true);
    this.clock = setInterval(() => this.tick(), 20_000);
    this.unsubStatus = subscribeStatus(hass, (ev) => this.set({ status: ev.status ?? {} }));
    this.unsubStatus.catch(() => undefined);
    void this.load();
  }
  /** The panel left the screen: give the lights back and stop listening. */
  disconnect() {
    if (!this.connection) return;
    this.stop();
    this.set({ onLights: false });
    this.connection = undefined;
    for (const type of GESTURES) window.removeEventListener(type, this.onGesture, true);
    clearInterval(this.clock);
    this.unsubStatus?.then((fn) => fn()).catch(() => undefined);
    this.unsubStatus = undefined;
  }
  async load() {
    if (!this.hass) return;
    try {
      const [cfg, lights] = await Promise.all([fetchConfig(this.hass), fetchLights(this.hass)]);
      this.lights = lights.lights;
      this.location = cfg.location;
      this.now = nowInZone(this.location.time_zone);
      this.minute = this.now.minute;
      this.cache = new WeakMap();
      const first = !this.loaded;
      if (first) this.date = this.now.date;
      this.loaded = true;
      this.loadError = "";
      if (!this.dirty) {
        this.config = this.saved = cfg.config;
        this.past = [];
        this.lastEdit = -1;
        this.issues = {};
        this.settle();
        if (!Object.keys(this.config.groups).length) this.page = "setup";
        // The home may have moved since these were saved, so check them all once.
        void this.validate(Object.keys(this.config.groups));
      }
    } catch (err) {
      const code = errorCode(err);
      this.loadError =
        code === "unauthorized"
          ? "Only administrators can edit Keyframe Lights."
          : code === "not_loaded" || code === "unknown_command"
            ? "The Keyframe Lights integration isn’t loaded. Check Settings ▸ Devices & services."
            : errorMessage(err);
    }
    this.emit();
  }
  private tick() {
    const before = this.now.date;
    this.now = nowInZone(this.location.time_zone);
    if (this.date === before) this.date = this.now.date;
    if (!this.playing) this.minute = this.now.minute;
    this.emit();
  }

  emit() {
    this.syncLights();
    this.dispatchEvent(new Event("change"));
  }
  set(p: Partial<Pick<Store, "page" | "kfId" | "narrow" | "picked" | "message" | "onLights" | "status" | "saving">>) {
    Object.assign(this, p);
    this.emit();
  }
  say(message: string) {
    this.set({ message });
    setTimeout(() => this.message === message && this.set({ message: "" }), 4500);
  }

  get group(): LightGroup {
    return this.config.groups[this.groupId];
  }
  get timeline(): Timeline {
    return this.group.timelines[this.timelineId];
  }
  get kf(): Keyframe {
    return this.timeline.keyframes.find((k) => k.id === this.kfId) ?? this.timeline.keyframes[0];
  }
  get scene(): Scene {
    return this.group.scenes[this.kf.scene_id];
  }
  get dirty() {
    return this.config !== this.saved;
  }
  get day(): EvaluateResponse {
    return this.evaluate(this.group, this.timeline);
  }

  /**
   * One day of a Timeline. Answers at once from the engine in the browser, and asks Home Assistant for its own
   * answer, which replaces this one unless the group has been edited again by then.
   */
  evaluate(group: LightGroup, timeline: Timeline): EvaluateResponse {
    const hit = this.cache.get(timeline);
    if (hit && hit.group === group && hit.key === this.date) return hit.res;
    let res: EvaluateResponse;
    try {
      res = evaluate(group, timeline, this.date, STEP, this.location, capsOf);
    } catch {
      res = { keyframes: [], samples: Array.from({ length: 1440 / STEP }, (_, i) => ({ minute: i * STEP, lights: {} })) };
    }
    this.cache.set(timeline, { key: this.date, group, res: complete(res, group) });
    if (this.config.groups[group.id] === group) {
      this.pending.set(timeline, group);
      this.askSoon();
    }
    return this.cache.get(timeline)!.res;
  }
  private askSoon = debounce(() => {
    const asked = [...this.pending];
    this.pending.clear();
    for (const [timeline, group] of asked) if (this.config.groups[group.id] === group) void this.ask(group, timeline);
  }, 250);
  private async ask(group: LightGroup, timeline: Timeline) {
    if (!this.hass) return;
    const key = this.date;
    try {
      const res = await evaluateTimeline(this.hass, group, timeline.id, key, STEP);
      const hit = this.cache.get(timeline);
      if (hit?.group !== group || hit.key !== key) return;
      hit.res = complete(res, group);
      this.emit();
    } catch {
      // Keep the browser's answer; `validate` reports what is wrong with the draft.
    }
  }

  /** Check Light Groups with the backend's rules. */
  private async validate(ids: string[]) {
    for (const id of ids) {
      const group = this.config.groups[id];
      if (!group || !this.hass) continue;
      try {
        const { issues } = await validateGroup(this.hass, group);
        if (this.config.groups[id] === group) this.setIssues(id, issues);
      } catch {
        // Saving validates again, and reports it.
      }
    }
  }
  private validateSoon = debounce(() => void this.validate(this.changedIds()), 400);
  private setIssues(id: string, issues: ValidationIssue[]) {
    // The backend compares with the saved groups; a light moved in this draft is only a problem if it still is one here.
    const taken = (eid: string | null) => Object.values(this.config.groups).some((g) => g.id !== id && g.lights.includes(eid ?? ""));
    this.issues = { ...this.issues, [id]: issues.filter((i) => i.code !== "light_in_two_groups" || taken(i.entity_id)) };
    this.emit();
  }
  private changedIds() {
    return Object.keys(this.config.groups).filter((id) => this.config.groups[id] !== this.saved.groups[id]);
  }

  /** The id of the selected Timeline, or null for Automatic. */
  selectedOf(groupId: string): string | null {
    return this.status[groupId]?.selected_timeline_id ?? null;
  }
  /** Select the Active Timeline. Takes effect at once, unlike edits. */
  async select(timelineId: string | null) {
    if (!this.hass) return;
    const g = this.group;
    try {
      await selectTimeline(this.hass, g.id, timelineId);
      this.say(timelineId ? `${g.name} now always follows ${g.timelines[timelineId]?.name}` : `${g.name} follows the weekdays again`);
    } catch (err) {
      this.say(`Could not select the Timeline: ${errorMessage(err)}`);
    }
  }
  /** Manual Holds of a Light Group: one for the whole group, or one per held light. */
  holdsOf(groupId: string): { entityId?: string; text: string; until: string | null }[] {
    const st = this.status[groupId];
    if (!st) return [];
    if (st.manual_hold.group) return [{ text: st.hold_cause?.summary || "A light was changed elsewhere.", until: st.hold_release_at?.group ?? null }];
    return st.manual_hold.lights.map((id) => ({
      entityId: id,
      text: st.held_light_causes?.[id]?.summary || `${lightName(id)} was changed elsewhere.`,
      until: st.hold_release_at?.lights[id] ?? null,
    }));
  }
  /** End a Manual Hold: of one light, or everything in the group. */
  async release(groupId: string, entityId?: string) {
    if (!this.hass) return;
    try {
      await releaseHold(this.hass, groupId, entityId);
      this.say(`Released: the Timeline drives ${entityId ? lightName(entityId) : this.config.groups[groupId]?.name} again`);
    } catch (err) {
      this.say(errorCode(err) === "not_found" ? "The Manual Hold has already ended" : `Could not release it: ${errorMessage(err)}`);
    }
  }

  /** Keep the real lights in step with `onLights` and the shown Scene. */
  private syncLights() {
    const on = this.onLights && this.hass && this.group && this.timeline ? this.group : undefined;
    if (this.shownOn && this.shownOn.groupId !== on?.id) {
      clearInterval(this.shownOn.timer);
      const id = this.shownOn.groupId;
      this.shownOn = undefined;
      if (this.hass) stopPreview(this.hass, id).catch(() => undefined);
    }
    if (!on) return;
    const key = JSON.stringify([this.scene, on.lights]);
    if (!this.shownOn) {
      this.shownOn = { groupId: on.id, key, timer: setInterval(() => void this.sendScene(), KEEP_ALIVE_MS) };
      void this.sendScene();
    } else if (this.shownOn.key !== key) {
      this.shownOn.key = key;
      this.sendSceneSoon();
    }
  }
  private sendSceneSoon = debounce(() => void this.sendScene(), 200);
  private async sendScene() {
    if (!this.hass || !this.onLights || this.shownOn?.groupId !== this.groupId) return;
    try {
      await previewScene(this.hass, this.group, this.scene);
    } catch (err) {
      this.onLights = false;
      this.say(`Could not show it on the lights: ${errorMessage(err)}`);
    }
  }

  /** The Timeline a Light Group follows on the shown date. */
  timelineOf(g: LightGroup): Timeline {
    const wd = weekdayOf(this.date);
    const all = Object.values(g.timelines);
    const fixed = g.timelines[this.selectedOf(g.id) ?? ""];
    if (fixed) return fixed;
    return all.find((t) => t.weekdays.includes(wd)) ?? all[0];
  }
  /** Point the selection at things that exist, after the Config was replaced. */
  private settle() {
    const groups = this.config.groups;
    this.picked = new Set([...this.picked].filter((k) => this.resolve(k)));
    if (!groups[this.groupId]) {
      this.groupId = Object.keys(groups)[0] ?? "";
      if (this.page !== "setup") this.page = "house";
    }
    if (!this.groupId) return;
    if (!this.timeline) this.timelineId = this.timelineOf(this.group).id;
    if (!this.timeline.keyframes.some((k) => k.id === this.kfId)) this.kfId = this.current().prev.id;
  }
  selectGroup(id: string) {
    this.stop();
    this.groupId = id;
    this.onLights = false;
    this.timelineId = this.timelineOf(this.group).id;
    this.selectActive();
  }
  /** Show another page; the lights go back to their Timeline. */
  go(page: Store["page"]) {
    this.stop();
    this.set({ page, onLights: false });
  }
  openRoom(id: string, kfId?: string) {
    this.page = "room";
    this.selectGroup(id);
    if (kfId) this.set({ kfId });
  }
  /** Show another date. The weekday decides which Timeline is shown. */
  setDate(date: string) {
    this.stop();
    this.date = date;
    if (!this.group) return this.emit();
    const id = this.timelineOf(this.group).id;
    if (id !== this.timelineId) {
      this.timelineId = id;
      this.kfId = this.current().prev.id;
    }
    this.picked = new Set([...this.picked].filter((k) => this.resolve(k)));
    this.emit();
  }
  editTimeline(id: string) {
    this.stop();
    this.timelineId = id;
    this.selectActive();
  }
  private selectActive() {
    this.kfId = this.current().prev.id;
    this.emit();
  }

  /** Minute of day of a keyframe on the shown date. */
  at(kf: Keyframe): number {
    return parseClock(this.day.keyframes.find((k) => k.keyframe_id === kf.id)?.at) ?? 0;
  }
  current() {
    const kfs = this.timeline.keyframes;
    const m = this.now.minute;
    const prev = [...kfs].reverse().find((k) => this.at(k) <= m) ?? kfs[kfs.length - 1];
    const next = kfs.find((k) => this.at(k) > m) ?? kfs[0];
    return { prev, next };
  }
  sampleAt(minute: number): Record<string, DisplaySetting> {
    const s = this.day.samples;
    return s[Math.min(s.length - 1, Math.max(0, Math.floor(minute / STEP)))].lights;
  }

  edit(fn: (g: LightGroup, t: Timeline, kf: Keyframe) => void) {
    this.remember(this.config);
    const g = clone(this.group);
    const t = g.timelines[this.timelineId];
    fn(g, t, t.keyframes.find((k) => k.id === this.kfId) ?? t.keyframes[0]);
    this.config = { ...this.config, groups: { ...this.config.groups, [g.id]: g } };
    this.emit();
  }
  /** One undo step per gesture: everything between two clicks, presses or drags. */
  private remember(before: Config) {
    this.validateSoon();
    if (this.gesture !== this.lastEdit) this.past = [...this.past.slice(-49), before];
    this.lastEdit = this.gesture;
  }
  get canUndo() {
    return this.past.length > 0;
  }
  undo() {
    const c = this.past.pop();
    if (!c) return;
    this.lastEdit = -1;
    this.config = c;
    if (this.page === "setup") this.page = "house";
    this.settle();
    this.validateSoon();
    this.emit();
  }
  /** Overlaps between keyframes at some time of the year. */
  get overlaps() {
    return (this.issues[this.groupId] ?? []).filter((i) => i.code === "overlap" && i.timeline_id === this.timelineId && i.keyframe_ids.length === 2 && i.keyframe_ids.every((id) => this.timeline.keyframes.some((k) => k.id === id)));
  }
  /** Everything else the backend has to say about the open Light Group. */
  get otherIssues() {
    const shown = new Set(this.overlaps);
    return (this.issues[this.groupId] ?? []).filter((i) => !shown.has(i));
  }
  span(kf: Keyframe) {
    const at = formatClock(this.at(kf));
    return this.day.keyframes.find((k) => k.keyframe_id === kf.id)?.span ?? { earliest: at, latest: at };
  }
  /** Keep two keyframes apart all year by bounding the solar one with a Clamp Window. */
  keepApart([a, b]: string[]) {
    const find = (id: string) => this.timeline.keyframes.find((k) => k.id === id)!;
    const [ka, kb] = [find(a), find(b)];
    const min = (t: string) => parseClock(t)!;
    this.edit((_g, t) => {
      const [ea, eb] = [a, b].map((id) => t.keyframes.find((k) => k.id === id)!);
      const mid = ka.sun && kb.sun ? Math.round((this.at(ka) + this.at(kb)) / 2) : null;
      if (eb.sun) eb.sun.clamp = { latest: eb.sun.clamp?.latest ?? null, earliest: formatClock(mid ?? min(this.span(ka).latest) + 5) };
      if (ea.sun) ea.sun.clamp = { earliest: ea.sun.clamp?.earliest ?? null, latest: formatClock(mid !== null ? mid - 5 : min(this.span(kb).earliest) - 5) };
    });
  }
  useScene(id: string) {
    this.edit((_g, _t, kf) => (kf.scene_id = id));
  }
  /** Give the Scene the look the real lights have now. */
  async capture() {
    if (!this.hass) return;
    const { groupId, scene } = this;
    try {
      const { lights } = await captureLights(this.hass, this.group.lights);
      if (this.groupId !== groupId || !this.group.scenes[scene.id]) return;
      this.gesture++;
      this.edit((g) => {
        for (const [id, look] of Object.entries(lights)) g.scenes[scene.id].lights[id] = look;
      });
    } catch (err) {
      this.say(`Could not read the lights: ${errorMessage(err)}`);
    }
  }

  async save() {
    if (!this.hass || this.saving) return;
    this.set({ saving: true });
    const target = this.config;
    const before = this.saved.groups;
    // Groups that gave up a light first, so another group can take it.
    const lost = (id: string) => (before[id]?.lights.some((l) => !target.groups[id].lights.includes(l)) ? 0 : 1);
    const changed = this.changedIds().sort((a, b) => lost(a) - lost(b));
    const failed: string[] = [];
    let error = "";
    const keep = (id: string, group?: LightGroup) => {
      const groups = { ...this.saved.groups };
      if (group) groups[id] = group;
      else delete groups[id];
      this.saved = { ...this.saved, groups };
    };
    try {
      for (const id of Object.keys(before)) {
        if (target.groups[id]) continue;
        await deleteGroup(this.hass, id).catch((err) => {
          if (errorCode(err) !== "not_found") throw err;
        });
        keep(id);
      }
      for (const id of changed) {
        const res = await saveGroup(this.hass, target.groups[id]);
        if (this.config.groups[id] === target.groups[id]) this.setIssues(id, res.issues ?? []);
        if (res.saved) keep(id, target.groups[id]);
        else {
          failed.push(id);
          error = res.issues.find(isError)?.message ?? "";
        }
      }
      if (!failed.length && this.config === target) {
        this.saved = target;
        this.past = [];
        this.lastEdit = -1;
      }
      const { lights } = await fetchLights(this.hass);
      this.lights = lights;
      if (failed.length) {
        if (!failed.includes(this.groupId) || this.page === "house") this.openRoom(failed[0]);
        this.say(`${failed.map((id) => target.groups[id].name).join(" and ")} not saved. ${error}`);
      } else this.say("Saved");
    } catch (err) {
      this.say(`Not everything is saved: ${errorMessage(err)}`);
    } finally {
      this.set({ saving: false });
    }
  }
  discard() {
    this.stop();
    this.past = [];
    this.lastEdit = -1;
    this.config = this.saved;
    this.onLights = false;
    this.settle();
    if (!this.groupId) this.page = "setup";
    void this.validate(Object.keys(this.config.groups));
    this.emit();
  }

  // --- keyframes ---

  get key(): Key {
    return keyOf(this.groupId, this.kf.id);
  }
  /** The Timeline that a view shows for a group: the open one in the editor, today's in the Whole house view. */
  private shown(g: LightGroup) {
    return this.page !== "house" && g.id === this.groupId ? g.timelines[this.timelineId] : this.timelineOf(g);
  }
  resolve(key: Key) {
    const [gid, kid] = key.split("|");
    const group = this.config.groups[gid];
    if (!group) return null;
    const timeline = this.shown(group);
    const index = timeline.keyframes.findIndex((k) => k.id === kid);
    return index < 0 ? null : { group, timeline, index, kf: timeline.keyframes[index] };
  }
  atOf(group: LightGroup, timeline: Timeline, kf: Keyframe) {
    return parseClock(this.evaluate(group, timeline).keyframes.find((k) => k.keyframe_id === kf.id)?.at) ?? 0;
  }
  minuteOf(key: Key) {
    const r = this.resolve(key);
    return r ? this.atOf(r.group, r.timeline, r.kf) : 0;
  }
  /** Room for a keyframe between its neighbours; neighbours that move along are not in the way. */
  private room(key: Key, moving: Set<Key>): [number, number] {
    const { group, timeline, index } = this.resolve(key)!;
    const kfs = timeline.keyframes;
    const free = (i: number) => kfs[i] && !moving.has(keyOf(group.id, kfs[i].id));
    return [
      free(index - 1) ? this.atOf(group, timeline, kfs[index - 1]) + 5 : 0,
      free(index + 1) ? this.atOf(group, timeline, kfs[index + 1]) - 5 : 1435,
    ];
  }
  /** Change several keyframes, in any number of Light Groups, as one step. */
  editKeys(keys: Iterable<Key>, fn: (kf: Keyframe, g: LightGroup, key: Key) => void) {
    this.remember(this.config);
    const groups = { ...this.config.groups };
    const cloned = new Set<string>();
    for (const key of keys) {
      const r = this.resolve(key);
      if (!r) continue;
      const gid = r.group.id;
      if (!cloned.has(gid)) (groups[gid] = clone(groups[gid]), cloned.add(gid));
      fn(groups[gid].timelines[r.timeline.id].keyframes[r.index], groups[gid], key);
    }
    this.config = { ...this.config, groups };
    this.emit();
  }
  /** Drag keyframes together: returns a function that puts them `delta` minutes from where they started. */
  startMove(keys: Key[]) {
    const moving = new Set(keys);
    const start = keys.map((key) => ({ key, at: this.minuteOf(key), range: this.room(key, moving), kf: this.resolve(key)!.kf }));
    const lo = Math.max(...start.map((s) => s.range[0] - s.at));
    const hi = Math.min(...start.map((s) => s.range[1] - s.at));
    let last = 0;
    return (delta: number) => {
      const lead = start[0].at;
      const d = Math.max(lo, Math.min(hi, Math.round((lead + delta) / 5) * 5 - lead));
      if (d === last) return;
      last = d;
      const by = new Map(start.map((s) => [s.key, s]));
      this.editKeys(keys, (kf, _g, key) => {
        const s = by.get(key)!;
        if (kf.sun) kf.sun.offset_minutes = Math.round((s.kf.sun!.offset_minutes + d) / 5) * 5;
        else kf.clock_time = formatClock(s.at + d);
      });
    };
  }
  move(keys: Key[], delta: number) {
    this.startMove(keys)(delta);
  }
  /** Tie keyframes to the clock or a Sun Event. Any that would pass a neighbour stay as they were. */
  setAnchor(keys: Key[], value: "clock" | SunEventKind) {
    const moving = new Set(keys);
    const plan = keys.map((key) => {
      const { kf } = this.resolve(key)!;
      const at = this.minuteOf(key);
      const [lo, hi] = this.room(key, moving);
      if (value === "clock") return { at, spec: null };
      const spec: SunSpec = { event: value, elevation: value === "elevation" ? 6 : null, direction: value === "elevation" ? (at < 780 ? "rising" : "setting") : null, offset_minutes: 0, compression: kf.sun?.compression ?? 100, clamp: null };
      const event = solarTime(spec, this.date, this.location);
      // Stay where the keyframe is; but "dawn - 6 h" means nobody wanted that, so then take the event itself if it fits.
      const offset = Math.round((at - event) / 5) * 5;
      spec.offset_minutes = Math.abs(offset) > 120 && event > lo && event < hi ? 0 : offset;
      return { at, spec };
    });
    const by = new Map(keys.map((k, i) => [k, plan[i]]));
    this.editKeys(keys, (kf, _g, key) => {
      const p = by.get(key)!;
      kf.kind = p.spec ? "solar" : "clock";
      kf.sun = p.spec;
      kf.clock_time = p.spec ? null : formatClock(p.at);
    });
  }
  /** Put keyframes at a clock time or offset, limited by their neighbours. */
  setTime(keys: Key[], value: number) {
    const moving = new Set(keys);
    let limited = 0;
    const by = new Map(keys.map((key) => {
      const { kf } = this.resolve(key)!;
      const at = this.minuteOf(key);
      const [lo, hi] = this.room(key, moving);
      const want = kf.sun ? at + value - kf.sun.offset_minutes : value;
      const to = Math.max(lo, Math.min(hi, want));
      if (to !== want) limited++;
      return [key, kf.sun ? kf.sun.offset_minutes + to - at : to];
    }));
    this.editKeys(keys, (kf, _g, key) => {
      if (kf.sun) kf.sun.offset_minutes = Math.round(by.get(key)!);
      else kf.clock_time = formatClock(by.get(key)!);
    });
    if (limited) this.say("Stopped at the neighbouring keyframe");
  }
  /** Keyframes in other Light Groups with the same Anchor. */
  matching(key: Key): Key[] {
    const a = anchorKey(this.resolve(key)!.kf);
    return Object.values(this.config.groups).flatMap((g) => this.shown(g).keyframes.filter((k) => anchorKey(k) === a).map((k) => keyOf(g.id, k.id)));
  }
  /** Brighter, dimmer, warmer or cooler, for every Scene the keyframes use. */
  shiftLook(keys: Key[], factor: number, kelvin: number) {
    const done = new Set<string>();
    this.editKeys(keys, (kf, g) => {
      const id = `${g.id}|${kf.scene_id}`;
      if (done.has(id)) return;
      done.add(id);
      const s = g.scenes[kf.scene_id];
      for (const l of [s.default, ...Object.values(s.lights)]) {
        if (!l) continue;
        if (l.brightness !== null) l.brightness = Math.max(1, Math.min(100, Math.round(l.brightness * factor)));
        if (l.color_temp_kelvin !== null) l.color_temp_kelvin = Math.max(2000, Math.min(6500, l.color_temp_kelvin + kelvin));
      }
    });
  }
  removeKeys(keys: Key[]) {
    let kept = 0;
    this.remember(this.config);
    const groups = { ...this.config.groups };
    for (const key of keys) {
      const r = this.resolve(key);
      if (!r) continue;
      const g = (groups[r.group.id] = clone(groups[r.group.id]));
      const t = g.timelines[r.timeline.id];
      if (t.keyframes.length < 2) kept++;
      else t.keyframes = t.keyframes.filter((k) => k.id !== r.kf.id);
    }
    this.config = { ...this.config, groups };
    this.picked = new Set();
    this.emit();
    if (kept) this.say("A Timeline keeps at least one keyframe");
  }
  /** Time of a keyframe on every third day of the year, for the year chart. */
  yearOf(kf: Keyframe): number[] {
    const y = Number(this.date.slice(0, 4));
    return Array.from({ length: 123 }, (_, i) => (kf.sun ? solarTime(kf.sun, dateFromDayOfYear(y, Math.min(daysInYear(y), 1 + i * 3)), this.location) : (parseClock(kf.clock_time) ?? 0)));
  }
  /** Give a weekday to a Timeline; every day always belongs to exactly one. */
  assignDay(timelineId: string, day: number) {
    this.edit((g) => {
      for (const t of Object.values(g.timelines)) t.weekdays = t.weekdays.filter((d) => d !== day);
      g.timelines[timelineId].weekdays = [...g.timelines[timelineId].weekdays, day].sort((a, b) => a - b);
    });
  }
  addTimeline() {
    const id = newId();
    this.edit((g, t) => {
      const c = clone(t);
      c.id = id;
      const names = new Set(Object.values(g.timelines).map((x) => x.name));
      let n = 2;
      while (names.has(`Timeline ${n}`)) n++;
      c.name = `Timeline ${n}`;
      c.weekdays = [];
      c.keyframes.forEach((k) => (k.id = newId()));
      g.timelines[id] = c;
    });
    this.editTimeline(id);
  }
  removeTimeline(id: string) {
    const days = this.group.timelines[id].weekdays;
    const rest = Object.keys(this.group.timelines).find((t) => t !== id)!;
    if (this.timelineId === id) this.timelineId = rest;
    this.edit((g) => {
      delete g.timelines[id];
      g.timelines[rest].weekdays = [...g.timelines[rest].weekdays, ...days].sort((a, b) => a - b);
    });
    this.kfId = this.kf.id;
  }
  addGroup(group: LightGroup) {
    this.remember(this.config);
    this.config = { ...this.config, groups: { ...this.config.groups, [group.id]: group } };
    this.openRoom(group.id);
  }
  removeGroup() {
    this.remember(this.config);
    const groups = { ...this.config.groups };
    const name = this.group.name;
    delete groups[this.groupId];
    this.onLights = false;
    this.config = { ...this.config, groups };
    const first = Object.keys(groups)[0];
    this.page = first ? "house" : "setup";
    if (first) this.selectGroup(first);
    this.say(`${name} is deleted when you save. Undo brings it back`);
  }

  /** Add a keyframe that looks exactly like the Timeline already does at that time. */
  add(minute: number) {
    const m = Math.max(5, Math.min(1430, Math.round(minute / 5) * 5));
    if (this.timeline.keyframes.some((k) => Math.abs(this.at(k) - m) < 5)) return;
    const look = this.sampleAt(m);
    this.stop();
    const at = this.timeline.keyframes.map((k) => this.at(k));
    const names = new Set(Object.values(this.group.scenes).map((x) => x.name));
    let n = 1;
    while (names.has(`Scene ${n}`)) n++;
    const s = newScene(`Scene ${n}`);
    const kf = newClockKeyframe(s.id, formatClock(m));
    this.edit((g, t) => {
      const first = look[g.lights[0]];
      s.default = { on: true, brightness: Math.round(first?.brightness ?? 50), color_temp_kelvin: first?.color_temp_kelvin ?? 2700, rgb_color: null };
      for (const id of g.lights) {
        const l = look[id];
        s.lights[id] = l.on
          ? { on: true, brightness: Math.round(l.brightness ?? 100), color_temp_kelvin: l.color_temp_kelvin, rgb_color: l.rgb_color }
          : { ...emptySetting(), on: false };
      }
      g.scenes[s.id] = s;
      const i = at.findIndex((a) => a > m);
      t.keyframes.splice(i < 0 ? t.keyframes.length : i, 0, kf);
    });
    this.set({ kfId: kf.id });
  }
  remove() {
    if (this.timeline.keyframes.length < 2) return;
    const id = this.kf.id;
    this.edit((_g, t) => (t.keyframes = t.keyframes.filter((k) => k.id !== id)));
    this.set({ kfId: this.timeline.keyframes[0].id });
  }
  /** How many keyframes (any Timeline) use this Scene. */
  uses(sceneId: string) {
    return Object.values(this.group.timelines).flatMap((t) => t.keyframes).filter((k) => k.scene_id === sceneId).length;
  }
  /** Give this keyframe its own copy of the Scene. */
  detach() {
    this.edit((g, _t, kf) => {
      const s = clone(g.scenes[kf.scene_id]);
      s.id = newId();
      s.name = `${s.name} (${formatClock(this.at(this.kf))})`;
      g.scenes[s.id] = s;
      kf.scene_id = s.id;
    });
  }
  /** Add a keyframe halfway to the next one. */
  addNext() {
    const kfs = this.timeline.keyframes;
    const next = kfs[kfs.indexOf(this.kf) + 1];
    this.add((this.at(this.kf) + (next ? this.at(next) : 1440)) / 2);
  }

  // --- the look of a Scene ---

  caps(ref: LightRef): Capabilities {
    return ref === ALL ? unionCapabilities(this.group.lights.map(capsOf)) : capsOf(ref);
  }
  look(ref: LightRef, scene: Scene = this.scene): LightSetting {
    if (ref === ALL) return scene.default ?? { ...emptySetting(), on: true, brightness: 100 };
    return limitToCapabilities(mergeSetting(scene.default, scene.lights[ref]), capsOf(ref));
  }
  isOwn(ref: LightRef, scene: Scene = this.scene) {
    return ref !== ALL && !!scene.lights[ref];
  }
  setLook(ref: LightRef, patch: Partial<LightSetting>, sceneId = this.scene.id) {
    this.edit((g) => {
      const s = g.scenes[sceneId];
      if (ref === ALL) s.default = { ...(s.default ?? emptySetting()), ...patch };
      else s.lights[ref] = { ...(s.lights[ref] ?? emptySetting()), ...patch };
    });
  }
  /** 0 is off; there is no separate power switch. */
  setBrightness(ref: LightRef, v: number, sceneId = this.scene.id) {
    this.setLook(ref, v <= 0 ? { on: false } : { on: true, brightness: v }, sceneId);
  }
  resetLook(ref: LightRef, sceneId = this.scene.id) {
    this.edit((g) => void delete g.scenes[sceneId].lights[ref]);
  }
  // --- Play day ---

  /** Play the shown day on the group's real lights, in a minute. The draft is sent once, at the start. */
  togglePlay() {
    if (this.playing) return this.stop();
    if (!this.hass) return;
    this.set({ onLights: false });
    this.playing = true;
    this.minute = 0;
    this.play(this.group, this.timeline.id);
    this.emit();
  }
  /** Play any group, saved or not. */
  play(group: LightGroup, timelineId: string, onMinute?: (minute: number | null) => void) {
    if (!this.hass) return;
    let sub: Promise<Unsubscribe> | undefined;
    const end = () => {
      if (sub && this.unsubPlay !== sub) return;
      this.unsubPlay = undefined;
      onMinute?.(null);
      this.stop();
    };
    sub = subscribePlayDay(
      this.hass,
      group,
      timelineId,
      this.date,
      (ev) => {
        if (sub && this.unsubPlay !== sub) return;
        if (ev.done) return end();
        const minute = ev.day_offset ? 1440 : ev.minute;
        if (onMinute) onMinute(minute);
        else {
          this.minute = minute;
          this.emit();
        }
      },
      0,
      PLAY_SECONDS,
    );
    this.unsubPlay = sub;
    sub.catch((err) => {
      if (this.unsubPlay !== sub) return;
      end();
      this.say(`Could not play the day: ${errorMessage(err)}`);
    });
  }
  stop() {
    const sub = this.unsubPlay;
    this.unsubPlay = undefined;
    sub?.then((fn) => fn()).catch(() => undefined);
    if (!this.playing) return;
    this.playing = false;
    this.minute = this.now.minute;
    this.emit();
  }
}

/** Every light of the group in every sample, so drawing never has to check. */
function complete(res: EvaluateResponse, group: LightGroup): EvaluateResponse {
  return {
    ...res,
    samples: res.samples.map((s) => (group.lights.every((id) => s.lights[id]) ? s : { ...s, lights: { ...Object.fromEntries(group.lights.map((id) => [id, OFF])), ...s.lights } })),
  };
}

export const level = (s: LightSetting) => (s.on === false ? 0 : (s.brightness ?? 100));

export const store = new Store();

/** CSS gradient stops of one light over the day. */
export function dayGradient(day: EvaluateResponse, id: string, every = 3): string {
  const stops = day.samples
    .filter((_, i) => i % every === 0)
    .map((s) => `rgb(${s.lights[id].display_rgb.join(" ")}) ${((s.minute / 1440) * 100).toFixed(2)}%`);
  return `linear-gradient(90deg, ${stops.join(",")})`;
}

export interface Style {
  id: string;
  name: string;
  text: string;
  frames: { name: string; clock?: string; sun?: SunEventKind; offset?: number; brightness: number; kelvin: number; rgb?: RGB }[];
}

export const STYLES: Style[] = [
  {
    id: "natural",
    name: "Natural",
    text: "Follows the sun: bright and cool at noon, warm from sunset.",
    frames: [
      { name: "Wake up", clock: "07:00", brightness: 40, kelvin: 2700 },
      { name: "Day", sun: "noon", brightness: 100, kelvin: 5000 },
      { name: "Evening", sun: "sunset", offset: 30, brightness: 65, kelvin: 2700 },
      { name: "Night", clock: "23:00", brightness: 10, kelvin: 2200 },
    ],
  },
  {
    id: "cosy",
    name: "Cosy evenings",
    text: "Plain white by day, then low and amber as soon as it gets dark.",
    frames: [
      { name: "Morning", clock: "07:30", brightness: 70, kelvin: 3500 },
      { name: "Late afternoon", sun: "sunset", offset: -60, brightness: 80, kelvin: 3200 },
      { name: "Cosy", sun: "sunset", offset: 60, brightness: 35, kelvin: 2200, rgb: [255, 140, 60] },
      { name: "Night", clock: "23:30", brightness: 8, kelvin: 2200, rgb: [255, 80, 25] },
    ],
  },
  {
    id: "owl",
    name: "Night owl",
    text: "Slow mornings, and workable light until well past midnight.",
    frames: [
      { name: "Night", clock: "02:00", brightness: 8, kelvin: 2200 },
      { name: "Slow start", clock: "09:30", brightness: 35, kelvin: 2700 },
      { name: "Day", clock: "12:30", brightness: 100, kelvin: 4500 },
      { name: "Evening", clock: "20:00", brightness: 75, kelvin: 3000 },
    ],
  },
];

export function groupFromStyle(name: string, lights: string[], style: Style): LightGroup {
  const scenes: Record<string, Scene> = {};
  const keyframes = style.frames.map((f) => {
    const s = newScene(f.name);
    s.default = { on: true, brightness: f.brightness, color_temp_kelvin: f.kelvin, rgb_color: null };
    if (f.rgb) for (const id of lights) if (capsOf(id).color) s.lights[id] = { ...emptySetting(), rgb_color: f.rgb };
    scenes[s.id] = s;
    if (f.clock) return newClockKeyframe(s.id, f.clock);
    const kf = newSolarKeyframe(s.id);
    kf.sun = { event: f.sun!, elevation: null, direction: null, offset_minutes: f.offset ?? 0, compression: 60, clamp: null };
    return kf;
  });
  const t: Timeline = { id: newId(), name: "Every day", weekdays: [0, 1, 2, 3, 4, 5, 6], keyframes };
  return { ...newGroup(name), lights, scenes, timelines: { [t.id]: t } };
}
