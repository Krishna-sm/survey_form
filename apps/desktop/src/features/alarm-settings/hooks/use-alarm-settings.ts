import { listen } from "@tauri-apps/api/event";
import { useCallback, useEffect, useState } from "react";
import { createId } from "../../../utils/id";
import { isTauriRuntime } from "../../../utils/runtime";
import {
  applyAppearance,
  fetchAppSettings,
  loadAppSettings,
  loadCachedAppearance,
  normalizeAppSettings,
  saveAppSettings,
} from "../api/alarm-settings-api";
import type {
  AppearanceMode,
  AppSettings,
  SnoozeOption,
} from "../types/alarm-settings";

export interface UseAlarmSettingsOptions {
  initialSettings?: AppSettings;
  disabled?: boolean;
}

/** Manages persisted application preferences, live theme sync, and default alarm options. */
export function useAlarmSettings(
  options?: UseAlarmSettingsOptions | AppSettings,
) {
  const normalizedOpts: UseAlarmSettingsOptions =
    options && "theme" in options
      ? { initialSettings: options }
      : (options ?? {});
  const { initialSettings, disabled = false } = normalizedOpts;
  const isControlledFixtures = initialSettings !== undefined;

  const [settings, setSettings] = useState<AppSettings>(() => {
    if (initialSettings) return initialSettings;
    const base = loadAppSettings();
    const cachedTheme = isTauriRuntime() ? loadCachedAppearance() : null;
    return cachedTheme ? { ...base, theme: cachedTheme } : base;
  });
  const [isLoading, setIsLoading] = useState(
    () => !disabled && !isControlledFixtures && isTauriRuntime(),
  );
  const [error, setError] = useState<string | null>(null);

  // Sync theme attribute immediately & react to OS scheme changes when mode is "system".
  useEffect(() => {
    if (disabled) return;
    applyAppearance(settings.theme);

    if (
      settings.theme !== "system" ||
      typeof window === "undefined" ||
      !window.matchMedia
    ) {
      return;
    }

    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handleChange = () => applyAppearance("system");
    mediaQuery.addEventListener?.("change", handleChange);
    return () => {
      mediaQuery.removeEventListener?.("change", handleChange);
    };
  }, [disabled, settings.theme]);

  // Load persisted SQLite settings on mount and listen for cross-window Tauri updates.
  useEffect(() => {
    if (disabled || isControlledFixtures || !isTauriRuntime()) return;
    let active = true;

    void fetchAppSettings()
      .then((loaded) => {
        if (!active) return;
        setSettings(loaded);
        setError(null);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : "Failed to load settings",
        );
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    let unlisten: (() => void) | undefined;
    void listen<Partial<AppSettings>>("app-settings-changed", (event) => {
      if (active) {
        setSettings(normalizeAppSettings(event.payload));
      }
    }).then((fn) => {
      unlisten = fn;
    });

    return () => {
      active = false;
      unlisten?.();
    };
  }, [disabled, isControlledFixtures]);

  const updateSettings = useCallback(
    (updater: (prev: AppSettings) => AppSettings) => {
      setSettings((prev) => {
        const next = normalizeAppSettings(updater(prev));
        if (!isControlledFixtures) {
          void saveAppSettings(next)
            .then((saved) => {
              if (isTauriRuntime()) {
                setSettings(saved);
              }
              setError(null);
            })
            .catch((err: unknown) => {
              setError(
                err instanceof Error ? err.message : "Failed to save settings",
              );
            });
        }
        return next;
      });
    },
    [isControlledFixtures],
  );

  const setTheme = useCallback(
    (theme: AppearanceMode) => {
      updateSettings((prev) => ({ ...prev, theme }));
    },
    [updateSettings],
  );

  const setNotificationsEnabled = useCallback(
    (notificationsEnabled: boolean) => {
      updateSettings((prev) => ({ ...prev, notificationsEnabled }));
    },
    [updateSettings],
  );

  const setDefaultSnoozeMinutes = useCallback(
    (defaultSnoozeMinutes: SnoozeOption | null) => {
      updateSettings((prev) => ({ ...prev, defaultSnoozeMinutes }));
    },
    [updateSettings],
  );

  const addDefaultNote = useCallback(
    (label: string) => {
      const trimmed = label.trim();
      if (!trimmed) return;
      updateSettings((prev) => ({
        ...prev,
        defaultNotes: [
          ...prev.defaultNotes,
          { id: createId(), label: trimmed },
        ],
      }));
    },
    [updateSettings],
  );

  const removeDefaultNote = useCallback(
    (id: string) => {
      updateSettings((prev) => ({
        ...prev,
        defaultNotes: prev.defaultNotes.filter((item) => item.id !== id),
      }));
    },
    [updateSettings],
  );

  return {
    settings,
    isLoading,
    error,
    setTheme,
    setNotificationsEnabled,
    setDefaultSnoozeMinutes,
    addDefaultNote,
    removeDefaultNote,
  };
}
