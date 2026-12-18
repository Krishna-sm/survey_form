import { invoke } from "@tauri-apps/api/core";
import { isTauriRuntime } from "../../alarm-templates/api/alarm-templates-api";
import type { HistoryEntry } from "../types/alarm-history";

const HISTORY_STORAGE_KEY = "daily-survey.alarm-history.v1";

export function loadLocalHistoryEntries(): HistoryEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as HistoryEntry[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveLocalHistoryEntries(entries: HistoryEntry[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(entries));
}

export async function fetchHistoryEntries(
  templateId?: string,
): Promise<HistoryEntry[]> {
  if (!isTauriRuntime()) {
    const local = loadLocalHistoryEntries();
    return templateId
      ? local.filter((entry) => entry.templateId === templateId)
      : local;
  }

  return invoke<HistoryEntry[]>("list_history_entries", {
    templateId: templateId ?? null,
  });
}
