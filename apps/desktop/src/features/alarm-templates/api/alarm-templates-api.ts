import {
  DATE_PATTERNS,
  formatDateInput,
  normalizeWeekdays,
} from "@survey-form/lib/date";
import { invoke } from "@tauri-apps/api/core";
import type { AlarmTemplateItem } from "../types/alarm-template";

const STORAGE_KEY = "daily-survey.alarm-templates.v1";

function isTauriRuntime(): boolean {
  return typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;
}

function normalizeStoredTemplate(item: AlarmTemplateItem): AlarmTemplateItem {
  return {
    ...item,
    weekdays: normalizeWeekdays(item.weekdays),
  };
}

export function loadAlarmTemplates(): AlarmTemplateItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as AlarmTemplateItem[];
    return Array.isArray(parsed) ? parsed.map(normalizeStoredTemplate) : [];
  } catch {
    return [];
  }
}

export function saveAlarmTemplates(templates: AlarmTemplateItem[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(templates));
}

export function getAlarmTemplateById(
  id: string | null,
): AlarmTemplateItem | undefined {
  const templates = loadAlarmTemplates();
  if (!id) return templates[0];
  return templates.find((item) => item.id === id) ?? templates[0];
}

export async function openAlarmPopupWindow(
  template: AlarmTemplateItem,
): Promise<void> {
  if (!isTauriRuntime()) return;
  await invoke("open_alarm_popup", {
    templateId: template.id,
    timeLabel: formatDateInput(template.alarmTime, DATE_PATTERNS.TIME_12H),
  });
}
