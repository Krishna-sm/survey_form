import { DATE_PATTERNS, formatDateInput } from "@survey-form/lib/date";
import { invoke } from "@tauri-apps/api/core";
import {
  fetchAlarmTemplateById,
  getAlarmTemplateById,
  isTauriRuntime,
} from "../../alarm-templates/api/alarm-templates-api";
import type { AlarmTodo } from "../../alarm-templates/types/alarm-template";
import type {
  AlarmDismissAction,
  AlarmPopupPayload,
} from "../types/alarm-popup";

export function loadAlarmPopupPayload(
  templateId: string | null,
  scheduledFor?: string | null,
): AlarmPopupPayload | null {
  const template = getAlarmTemplateById(templateId);
  if (!template) return null;

  return {
    templateId: template.id,
    timeLabel: formatDateInput(template.alarmTime, DATE_PATTERNS.TIME_12H),
    snoozeMinutes: template.snoozeMinutes,
    todos: template.todos,
    ...(scheduledFor ? { scheduledFor } : {}),
  };
}

export async function fetchAlarmPopupPayload(
  templateId: string | null,
  scheduledFor?: string | null,
): Promise<AlarmPopupPayload | null> {
  if (!isTauriRuntime()) {
    return loadAlarmPopupPayload(templateId, scheduledFor);
  }
  const template = await fetchAlarmTemplateById(templateId);
  if (!template) return null;

  return {
    templateId: template.id,
    timeLabel: formatDateInput(template.alarmTime, DATE_PATTERNS.TIME_12H),
    snoozeMinutes: template.snoozeMinutes,
    todos: template.todos,
    ...(scheduledFor ? { scheduledFor } : {}),
  };
}

export interface DismissAlarmPopupOptions {
  scheduledFor?: string;
  checkedItems?: AlarmTodo[];
  note?: string;
}

export async function dismissAlarmPopup(
  action: AlarmDismissAction,
  templateId: string,
  options?: DismissAlarmPopupOptions,
): Promise<void> {
  if (!isTauriRuntime()) return;
  const trimmedNote = options?.note?.trim();
  await invoke("dismiss_alarm_popup", {
    action,
    templateId,
    scheduledFor: options?.scheduledFor ?? null,
    checkedItems: options?.checkedItems ?? [],
    note: trimmedNote ? trimmedNote : null,
  });
}
