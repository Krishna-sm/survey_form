import { invoke } from "@tauri-apps/api/core";
import { createId } from "../../../utils/id";
import { isTauriRuntime } from "../../alarm-templates/api/alarm-templates-api";
import {
  type AppearanceMode,
  type AppSettings,
  DEFAULT_APP_SETTINGS,
  type SnoozeOption,
} from "../types/alarm-settings";

const STORAGE_KEY = "daily-survey.app-settings.v1";

function isAppearanceMode(value: unknown): value is AppearanceMode {
  return value === "system" || value === "light" || value === "dark";
}

function isSnoozeOption(value: unknown): value is SnoozeOption {
  return value === 5 || value === 10 || value === 15;
}

/** Normalize raw persisted settings into safe bounded values. */
export function normalizeAppSettings(
  raw: Partial<AppSettings> | null | undefined,
): AppSettings {
  const defaultNotes = Array.isArray(raw?.defaultNotes)
    ? raw.defaultNotes
        .filter((item) => typeof item?.label === "string" && item.label.trim())
        .map((item) => ({
          id:
            typeof item.id === "string" && item.id.trim()
              ? item.id
              : createId(),
          label: item.label.trim(),
        }))
    : [];

  return {
    theme: isAppearanceMode(raw?.theme)
      ? raw.theme
      : DEFAULT_APP_SETTINGS.theme,
    notificationsEnabled:
      typeof raw?.notificationsEnabled === "boolean"
        ? raw.notificationsEnabled
        : DEFAULT_APP_SETTINGS.notificationsEnabled,
    defaultSnoozeMinutes: isSnoozeOption(raw?.defaultSnoozeMinutes)
      ? raw.defaultSnoozeMinutes
      : null,
    defaultNotes,
  };
}

/** Resolve `"system"` to `"light"` or `"dark"` using prefers-color-scheme. */
export function resolveAppliedTheme(mode: AppearanceMode): "light" | "dark" {
  if (mode === "light" || mode === "dark") return mode;
  if (typeof window === "undefined" || !window.matchMedia) return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

/** Apply light or dark Indigo tokens on the document root element. */
export function applyAppearance(mode: AppearanceMode): "light" | "dark" {
  const resolved = resolveAppliedTheme(mode);
  if (typeof document !== "undefined") {
    const root = document.documentElement;
    root.setAttribute("data-theme", resolved);
    root.classList.toggle("dark", resolved === "dark");
  }
  return resolved;
}

export function loadAppSettings(): AppSettings {
  if (typeof window === "undefined") return { ...DEFAULT_APP_SETTINGS };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_APP_SETTINGS };
    return normalizeAppSettings(JSON.parse(raw) as Partial<AppSettings>);
  } catch {
    return { ...DEFAULT_APP_SETTINGS };
  }
}

export function persistLocalAppSettings(settings: AppSettings): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
}

export async function fetchAppSettings(): Promise<AppSettings> {
  if (!isTauriRuntime()) return loadAppSettings();
  const loaded = await invoke<AppSettings>("get_app_settings");
  return normalizeAppSettings(loaded);
}

export async function saveAppSettings(next: AppSettings): Promise<AppSettings> {
  const normalized = normalizeAppSettings(next);
  if (!isTauriRuntime()) {
    persistLocalAppSettings(normalized);
    return normalized;
  }

  const saved = await invoke<AppSettings>("update_app_settings", {
    input: {
      theme: normalized.theme,
      notificationsEnabled: normalized.notificationsEnabled,
      defaultSnoozeMinutes: normalized.defaultSnoozeMinutes,
      defaultNotes: normalized.defaultNotes.map((item) => ({
        id: item.id || null,
        label: item.label,
      })),
    },
  });
  return normalizeAppSettings(saved);
}
