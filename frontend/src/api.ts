/** Thin wrappers around the keyframe_lights WebSocket commands (docs/plan.md). */

import type {
  CaptureResponse,
  ConfigResponse,
  EvaluateResponse,
  HomeAssistant,
  IssuesResponse,
  LightGroup,
  LightsResponse,
  PlayEvent,
  SaveResponse,
  Scene,
  StatusEvent,
  Unsubscribe,
} from "./types";

const P = "keyframe_lights";

export const fetchConfig = (hass: HomeAssistant) =>
  hass.connection.sendMessagePromise<ConfigResponse>({ type: `${P}/config` });

export const fetchLights = (hass: HomeAssistant) =>
  hass.connection.sendMessagePromise<LightsResponse>({ type: `${P}/lights` });

export const validateGroup = (hass: HomeAssistant, group: LightGroup) =>
  hass.connection.sendMessagePromise<IssuesResponse>({ type: `${P}/validate`, group });

export const saveGroup = (hass: HomeAssistant, group: LightGroup) =>
  hass.connection.sendMessagePromise<SaveResponse>({ type: `${P}/group/save`, group });

export const deleteGroup = (hass: HomeAssistant, groupId: string) =>
  hass.connection.sendMessagePromise<Record<string, never>>({ type: `${P}/group/delete`, group_id: groupId });

export const evaluateTimeline = (
  hass: HomeAssistant,
  group: LightGroup,
  timelineId: string,
  date: string,
  stepMinutes = 5,
) =>
  hass.connection.sendMessagePromise<EvaluateResponse>({
    type: `${P}/evaluate`,
    group,
    timeline_id: timelineId,
    date,
    step_minutes: stepMinutes,
  });

export const captureLights = (hass: HomeAssistant, entityIds: string[]) =>
  hass.connection.sendMessagePromise<CaptureResponse>({ type: `${P}/capture`, entity_ids: entityIds });

export const subscribeStatus = (hass: HomeAssistant, callback: (event: StatusEvent) => void): Promise<Unsubscribe> =>
  hass.connection.subscribeMessage<StatusEvent>(callback, { type: `${P}/status/subscribe` });

// --- Preview: the group's real lights follow the editor ---------------------------

/**
 * Play a Timeline at speed on the real lights (the unsaved draft). Events report
 * the simulated wall-clock minute, then `{done: true}`. Unsubscribing ends it early.
 */
export const subscribePlayDay = (
  hass: HomeAssistant,
  group: LightGroup,
  timelineId: string,
  date: string,
  callback: (event: PlayEvent) => void,
  startMinute = 240,
  durationS = 60,
): Promise<Unsubscribe> =>
  hass.connection.subscribeMessage<PlayEvent>(callback, {
    type: `${P}/preview/play`,
    group,
    timeline_id: timelineId,
    date,
    start_minute: startMinute,
    duration_s: durationS,
  });

/** Show a Scene on the real lights. Repeat to update; the backend stops after 120 s without a call. */
export const previewScene = (hass: HomeAssistant, group: LightGroup, scene: Scene) =>
  hass.connection.sendMessagePromise<Record<string, never>>({ type: `${P}/preview/scene`, group, scene });

/** End any Preview of the Light Group; the Timeline takes over again. */
export const stopPreview = (hass: HomeAssistant, groupId: string) =>
  hass.connection.sendMessagePromise<Record<string, never>>({ type: `${P}/preview/stop`, group_id: groupId });

/** End a Manual Hold: the whole Light Group, or one light held under Hold Light. */
export const releaseHold = (hass: HomeAssistant, groupId: string, entityId?: string) =>
  hass.connection.sendMessagePromise<Record<string, never>>({
    type: `${P}/hold/release`,
    group_id: groupId,
    ...(entityId ? { entity_id: entityId } : {}),
  });

/**
 * Select a Timeline as the Active Timeline until cleared (`timelineId` null = Automatic, the weekday
 * assignment). The lights crossfade into it; with `turnOn` a Light Group that is off is switched on too.
 */
export const selectTimeline = (hass: HomeAssistant, groupId: string, timelineId: string | null, turnOn = false) =>
  hass.connection.sendMessagePromise<Record<string, never>>({
    type: `${P}/timeline/select`,
    group_id: groupId,
    timeline_id: timelineId,
    turn_on: turnOn,
  });

/**
 * Error codes the backend uses (besides Home Assistant's own):
 * unauthorized, not_loaded, invalid_format, not_found, evaluation_failed.
 */
export type ApiErrorCode = "unauthorized" | "not_loaded" | "invalid_format" | "not_found" | "evaluation_failed" | string;

/** The `code` of a rejected sendMessagePromise ({code, message}), if any. */
export function errorCode(err: unknown): ApiErrorCode | undefined {
  if (err && typeof err === "object" && "code" in err) {
    const code = (err as { code: unknown }).code;
    return typeof code === "string" ? code : code != null ? String(code) : undefined;
  }
  return undefined;
}

/** Human readable message from a rejected sendMessagePromise. */
export function errorMessage(err: unknown): string {
  if (err && typeof err === "object" && "message" in err && typeof (err as { message: unknown }).message === "string") {
    return (err as { message: string }).message;
  }
  if (typeof err === "string") return err;
  return "Unknown error";
}
