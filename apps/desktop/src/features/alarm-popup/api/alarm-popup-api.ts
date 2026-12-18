import { DATE_PATTERNS, formatDateInput } from "@survey-form/lib/date";
import { invoke } from "@tauri-apps/api/core";
import { getAlarmTemplateById } from "../../alarm-templates/api/alarm-templates-api";
import type {
  AlarmDismissAction,
  AlarmPopupPayload,
} from "../types/alarm-popup";

function isTauriRuntime(): boolean {
  return typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;
}

export function loadAlarmPopupPayload(
  templateId: string | null,
): AlarmPopupPayload | null {
  const template = getAlarmTemplateById(templateId);
  if (!template) return null;

  return {
    templateId: template.id,
    timeLabel: formatDateInput(template.alarmTime, DATE_PATTERNS.TIME_12H),
    snoozeMinutes: template.snoozeMinutes,
    todos: template.todos,
  };
}

export async function dismissAlarmPopup(
  action: AlarmDismissAction,
  templateId: string,
): Promise<void> {
  if (!isTauriRuntime()) return;
  await invoke("dismiss_alarm_popup", { action, templateId });
}
