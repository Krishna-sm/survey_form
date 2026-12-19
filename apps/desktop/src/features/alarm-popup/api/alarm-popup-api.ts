import {
  DATE_PATTERNS,
  type Weekday,
  formatDateInput,
} from "@survey-form/lib/date";
import { invoke } from "@tauri-apps/api/core";
import { isTauriRuntime } from "../../../utils/runtime";
import {
  fetchAlarmTemplateById,
  getAlarmTemplateById,
} from "../../alarm-templates/api/alarm-templates-api";
import type { AlarmTodo } from "../../alarm-templates/types/alarm-template";
import type {
  AlarmDismissAction,
  AlarmPopupPayload,
  AlarmTodayStatus,
} from "../types/alarm-popup";

const WEEKDAY_BY_INDEX: Weekday[] = [
  "sun",
  "mon",
  "tue",
  "wed",
  "thu",
  "fri",
  "sat",
];

function buildLocalTodayStatus(
  alarmTime: string,
  weekdays: Weekday[],
  isEnabled: boolean,
): AlarmTodayStatus {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  const todayKey = WEEKDAY_BY_INDEX[now.getDay()];
  return {
    scheduledFor: `${year}-${month}-${day}T${alarmTime}`,
    isEnabled,
    isScheduledToday:
      weekdays.length === 0 || (todayKey ? weekdays.includes(todayKey) : false),
    isCompletedToday: false,
  };
}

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
    ...(scheduledFor
      ? { scheduledFor }
      : {
          todayStatus: buildLocalTodayStatus(
            template.alarmTime,
            template.weekdays,
            template.isEnabled,
          ),
        }),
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

  const todayStatus = scheduledFor
    ? undefined
    : await invoke<AlarmTodayStatus | null>("get_today_alarm_status", {
        templateId: template.id,
      });

  return {
    templateId: template.id,
    timeLabel: formatDateInput(template.alarmTime, DATE_PATTERNS.TIME_12H),
    snoozeMinutes: template.snoozeMinutes,
    todos: template.todos,
    ...(scheduledFor ? { scheduledFor } : todayStatus ? { todayStatus } : {}),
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
