import { invoke } from "@tauri-apps/api/core";
import { getAlarmTemplateById } from "../../alarm-templates/api/alarm-templates-api";
import { formatAlarmTime } from "../../alarm-templates/types/alarm-template";
import type {
  AlarmDismissAction,
  AlarmPopupPayload,
} from "../types/alarm-popup";

function isTauriRuntime(): boolean {
  return typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;
}

export function loadAlarmPopupPayload(
  templateId: string | null,
): AlarmPopupPayload {
  const template = getAlarmTemplateById(templateId);
  return {
    templateId: template?.id ?? "tpl-default",
    timeLabel: formatAlarmTime(template?.alarmTime ?? "10:45"),
    snoozeMinutes: template?.snoozeMinutes ?? 10,
    todos: template?.todos ?? [
      { id: "todo-1", label: "Pitch" },
      { id: "todo-2", label: "Pen" },
      { id: "todo-3", label: "Laptop" },
      { id: "todo-4", label: "Notepad" },
    ],
  };
}

export async function dismissAlarmPopup(
  action: AlarmDismissAction,
  templateId: string,
): Promise<void> {
  if (!isTauriRuntime()) return;
  await invoke("dismiss_alarm_popup", { action, templateId });
}
