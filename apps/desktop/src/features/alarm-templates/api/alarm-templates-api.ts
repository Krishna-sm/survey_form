import {
  DATE_PATTERNS,
  formatDateInput,
  normalizeWeekdays,
} from "@survey-form/lib/date";
import { invoke } from "@tauri-apps/api/core";
import { createId } from "../../../utils/id";
import type {
  AlarmTemplateDraft,
  AlarmTemplateItem,
} from "../types/alarm-template";

const STORAGE_KEY = "daily-survey.alarm-templates.v1";

export function isTauriRuntime(): boolean {
  return typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;
}

function normalizeStoredTemplate(item: AlarmTemplateItem): AlarmTemplateItem {
  return {
    ...item,
    snoozeMinutes: item.snoozeMinutes ?? null,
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

export async function fetchAlarmTemplates(): Promise<AlarmTemplateItem[]> {
  if (!isTauriRuntime()) return loadAlarmTemplates();
  const rows = await invoke<AlarmTemplateItem[]>("list_alarm_templates");
  return rows.map(normalizeStoredTemplate);
}

export async function fetchAlarmTemplateById(
  id: string | null,
): Promise<AlarmTemplateItem | null> {
  if (!isTauriRuntime()) return getAlarmTemplateById(id) ?? null;
  if (!id) {
    const all = await fetchAlarmTemplates();
    return all[0] ?? null;
  }
  const found = await invoke<AlarmTemplateItem | null>("get_alarm_template", {
    id,
  });
  return found ? normalizeStoredTemplate(found) : null;
}

export async function createAlarmTemplateRecord(
  draft: AlarmTemplateDraft,
): Promise<AlarmTemplateItem> {
  const weekdays = normalizeWeekdays(draft.weekdays ?? []);
  if (!isTauriRuntime()) {
    const created: AlarmTemplateItem = {
      id: createId(),
      alarmTime: draft.alarmTime,
      snoozeMinutes: draft.snoozeMinutes,
      isEnabled: draft.isEnabled ?? true,
      weekdays,
      todos: draft.todos,
    };
    const next = [created, ...loadAlarmTemplates()];
    saveAlarmTemplates(next);
    return created;
  }

  const created = await invoke<AlarmTemplateItem>("create_alarm_template", {
    input: {
      alarmTime: draft.alarmTime,
      snoozeMinutes: draft.snoozeMinutes,
      isEnabled: draft.isEnabled ?? true,
      weekdays,
      todos: draft.todos.map((t) => ({ id: t.id || null, label: t.label })),
    },
  });
  return normalizeStoredTemplate(created);
}

export async function updateAlarmTemplateRecord(
  draft: AlarmTemplateDraft & { id: string },
): Promise<AlarmTemplateItem> {
  const weekdays = normalizeWeekdays(draft.weekdays ?? []);
  if (!isTauriRuntime()) {
    const existing = loadAlarmTemplates();
    let updatedItem: AlarmTemplateItem | null = null;
    const next = existing.map((tpl) => {
      if (tpl.id !== draft.id) return tpl;
      updatedItem = {
        ...tpl,
        alarmTime: draft.alarmTime,
        snoozeMinutes: draft.snoozeMinutes,
        weekdays,
        todos: draft.todos,
      };
      return updatedItem;
    });
    saveAlarmTemplates(next);
    if (!updatedItem) throw new Error("Alarm template not found");
    return updatedItem;
  }

  const updated = await invoke<AlarmTemplateItem>("update_alarm_template", {
    input: {
      id: draft.id,
      alarmTime: draft.alarmTime,
      snoozeMinutes: draft.snoozeMinutes,
      isEnabled: draft.isEnabled ?? null,
      weekdays,
      todos: draft.todos.map((t) => ({ id: t.id || null, label: t.label })),
    },
  });
  return normalizeStoredTemplate(updated);
}

export async function toggleAlarmTemplateRecord(
  id: string,
  isEnabled: boolean,
): Promise<AlarmTemplateItem | null> {
  if (!isTauriRuntime()) {
    const next = loadAlarmTemplates().map((tpl) =>
      tpl.id === id ? { ...tpl, isEnabled } : tpl,
    );
    saveAlarmTemplates(next);
    return next.find((tpl) => tpl.id === id) ?? null;
  }

  const updated = await invoke<AlarmTemplateItem>("toggle_alarm_template", {
    id,
    isEnabled,
  });
  return normalizeStoredTemplate(updated);
}

export async function deleteAlarmTemplateRecord(id: string): Promise<boolean> {
  if (!isTauriRuntime()) {
    const current = loadAlarmTemplates();
    const next = current.filter((tpl) => tpl.id !== id);
    saveAlarmTemplates(next);
    return next.length < current.length;
  }

  return invoke<boolean>("delete_alarm_template", { id });
}

export async function openAlarmPopupWindow(
  template: AlarmTemplateItem,
  scheduledFor?: string,
): Promise<void> {
  if (!isTauriRuntime()) return;
  await invoke("open_alarm_popup", {
    templateId: template.id,
    timeLabel: formatDateInput(template.alarmTime, DATE_PATTERNS.TIME_12H),
    scheduledFor: scheduledFor ?? null,
  });
}
