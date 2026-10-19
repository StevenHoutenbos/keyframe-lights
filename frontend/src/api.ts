/** Thin wrappers around the keyframe_lights WebSocket commands (docs/plan.md). */

import type {
  CaptureResponse,
  ConfigResponse,
  EvaluateResponse,
  HomeAssistant,
  IssuesResponse,
  LightGroup,
  LightsResponse,
  SaveResponse,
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
