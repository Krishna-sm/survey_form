import { parseIsoDateTime, toUtcIsoString } from "@survey-form/lib/date";
import { invoke } from "@tauri-apps/api/core";
import { createId } from "../../../utils/id";
import { isTauriRuntime } from "../../../utils/runtime";
import type {
  DailyLog,
  DailyLogItem,
  UpsertDailyLogInput,
} from "../types/daily-logs";

const STORAGE_KEY = "daily-survey.daily-logs.v1";

function normalizeItems(rawItems: unknown): DailyLogItem[] {
  if (!Array.isArray(rawItems)) return [];
  const normalized: DailyLogItem[] = [];
  for (const raw of rawItems) {
    if (!raw || typeof raw !== "object") continue;
    const candidate = raw as Partial<DailyLogItem>;
    if (typeof candidate.label !== "string") continue;
    const label = candidate.label.trim();
    if (!label) continue;
    normalized.push({
      id:
        typeof candidate.id === "string" && candidate.id.trim()
          ? candidate.id
          : createId(),
      label,
      isDone: Boolean(candidate.isDone),
    });
  }
  return normalized;
}

/** Normalize raw persisted log records into safe, datetime-validated domain objects. */
export function normalizeDailyLog(
  raw: Partial<DailyLog> | null | undefined,
): DailyLog | null {
  if (!raw || typeof raw.logDate !== "string" || !raw.logDate.trim()) {
    return null;
  }
  const fallbackNow = toUtcIsoString();
  const createdAt =
    typeof raw.createdAt === "string" && parseIsoDateTime(raw.createdAt)
      ? raw.createdAt
      : fallbackNow;
  const updatedAt =
    typeof raw.updatedAt === "string" && parseIsoDateTime(raw.updatedAt)
      ? raw.updatedAt
      : createdAt;

  return {
    logDate: raw.logDate,
    items: normalizeItems(raw.items),
    summary: typeof raw.summary === "string" ? raw.summary : "",
    createdAt,
    updatedAt,
  };
}

function readLocalLogs(): Record<string, DailyLog> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, Partial<DailyLog>>;
    const result: Record<string, DailyLog> = {};
    for (const [dateIso, entry] of Object.entries(parsed)) {
      const normalized = normalizeDailyLog(entry);
      if (normalized) result[dateIso] = normalized;
    }
    return result;
  } catch {
    return {};
  }
}

function writeLocalLogs(logs: Record<string, DailyLog>): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(logs));
  } catch {
    // Ignore storage quota or privacy-mode errors.
  }
}

export async function fetchDailyLog(logDate: string): Promise<DailyLog | null> {
  if (!isTauriRuntime()) {
    return readLocalLogs()[logDate] ?? null;
  }
  const loaded = await invoke<DailyLog | null>("get_daily_log", { logDate });
  return normalizeDailyLog(loaded);
}

export async function saveDailyLog(
  input: UpsertDailyLogInput,
): Promise<DailyLog> {
  const cleanItems = normalizeItems(input.items);

  if (!isTauriRuntime()) {
    const logs = readLocalLogs();
    const nowUtc = toUtcIsoString();
    const existing = logs[input.logDate];
    const saved: DailyLog = {
      logDate: input.logDate,
      items: cleanItems,
      summary: input.summary,
      createdAt: existing?.createdAt ?? nowUtc,
      updatedAt: nowUtc,
    };
    logs[input.logDate] = saved;
    writeLocalLogs(logs);
    return saved;
  }

  const saved = await invoke<DailyLog>("upsert_daily_log", {
    input: {
      logDate: input.logDate,
      items: cleanItems.map((item) => ({
        id: item.id || null,
        label: item.label,
        isDone: item.isDone,
      })),
      summary: input.summary,
    },
  });

  const normalized = normalizeDailyLog(saved);
  if (!normalized) {
    throw new Error("Failed to normalize saved daily log.");
  }
  return normalized;
}
