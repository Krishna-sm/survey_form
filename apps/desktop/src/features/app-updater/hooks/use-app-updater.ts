import { relaunch } from "@tauri-apps/plugin-process";
import {
  check,
  type DownloadEvent,
  type Update,
} from "@tauri-apps/plugin-updater";
import { useCallback, useEffect, useRef, useState } from "react";
import { isTauriRuntime } from "../../../utils/runtime";

const AUTO_DOWNLOAD_KEY = "daily-survey.auto-update-download";
const INITIAL_CHECK_DELAY_MS = 10_000;
const CHECK_INTERVAL_MS = 6 * 60 * 60 * 1000;

export type UpdaterStatus =
  | "idle"
  | "checking"
  | "available"
  | "downloading"
  | "ready"
  | "installing"
  | "up-to-date"
  | "error";

export interface UseAppUpdaterOptions {
  disabled?: boolean;
  disableSchedule?: boolean;
}

export interface AppUpdaterState {
  status: UpdaterStatus;
  availableVersion: string | null;
  progress: number | null;
  autoDownload: boolean;
  error: string | null;
  bannerDismissed: boolean;
  setAutoDownload: (enabled: boolean) => void;
  checkForUpdates: (manual?: boolean) => Promise<void>;
  downloadUpdate: () => Promise<void>;
  installAndRestart: () => Promise<void>;
  dismissBanner: () => void;
}

function closeUpdate(update: Update | null): void {
  if (update) void update.close().catch(() => {});
}

function readAutoDownload(): boolean {
  try {
    const stored = window.localStorage.getItem(AUTO_DOWNLOAD_KEY);
    return stored === null ? true : stored === "true";
  } catch {
    return true;
  }
}

/** Manages OTA update checks, background downloads, and user-triggered restarts. */
export function useAppUpdater({
  disabled = false,
  disableSchedule = false,
}: UseAppUpdaterOptions = {}): AppUpdaterState {
  const [status, setStatus] = useState<UpdaterStatus>("idle");
  const [availableVersion, setAvailableVersion] = useState<string | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [autoDownload, setAutoDownloadState] = useState<boolean>(() =>
    typeof window === "undefined" ? true : readAutoDownload(),
  );
  const [error, setError] = useState<string | null>(null);
  const [bannerDismissed, setBannerDismissed] = useState(false);

  const pendingUpdateRef = useRef<Update | null>(null);
  const downloadedVersionRef = useRef<string | null>(null);
  const busyRef = useRef(false);
  const autoDownloadRef = useRef(autoDownload);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      closeUpdate(pendingUpdateRef.current);
      pendingUpdateRef.current = null;
      downloadedVersionRef.current = null;
    };
  }, []);

  const setAutoDownload = useCallback((enabled: boolean) => {
    autoDownloadRef.current = enabled;
    setAutoDownloadState(enabled);
    try {
      window.localStorage.setItem(AUTO_DOWNLOAD_KEY, String(enabled));
    } catch {
      // Ignore storage quota or sandbox errors.
    }
  }, []);

  const runDownload = useCallback(async (update: Update, silent: boolean) => {
    setStatus("downloading");
    setProgress(null);
    setError(null);

    let downloaded = 0;
    let total: number | null = null;

    try {
      await update.download((event: DownloadEvent) => {
        if (!mountedRef.current) return;
        if (event.event === "Started") {
          total = event.data.contentLength ?? null;
          setProgress(total && total > 0 ? 0 : null);
        } else if (event.event === "Progress") {
          downloaded += event.data.chunkLength;
          if (total && total > 0) {
            setProgress(Math.min(100, Math.round((downloaded / total) * 100)));
          }
        }
      });
      if (!mountedRef.current) return;
      downloadedVersionRef.current = update.version;
      setProgress(100);
      setStatus("ready");
      setBannerDismissed(false);
    } catch (err: unknown) {
      if (!mountedRef.current) return;
      if (silent) {
        setStatus("available");
      } else {
        setStatus("error");
        setError(err instanceof Error ? err.message : "Update download failed");
      }
    }
  }, []);

  const checkForUpdates = useCallback(
    async (manual = false) => {
      if (disabled || busyRef.current || !isTauriRuntime()) return;

      busyRef.current = true;
      setStatus("checking");
      setError(null);

      try {
        const update = await check();
        if (!mountedRef.current) {
          closeUpdate(update);
          return;
        }

        if (!update) {
          closeUpdate(pendingUpdateRef.current);
          pendingUpdateRef.current = null;
          downloadedVersionRef.current = null;
          setAvailableVersion(null);
          setProgress(null);
          setStatus("up-to-date");
          return;
        }

        const previous = pendingUpdateRef.current;
        if (previous && previous.version === update.version) {
          closeUpdate(update);
          if (downloadedVersionRef.current === update.version) {
            setStatus("ready");
          } else if (autoDownloadRef.current) {
            await runDownload(previous, !manual);
          } else {
            setStatus("available");
          }
          return;
        }

        pendingUpdateRef.current = update;
        downloadedVersionRef.current = null;
        closeUpdate(previous);
        setAvailableVersion(update.version);
        setBannerDismissed(false);

        if (autoDownloadRef.current) {
          await runDownload(update, !manual);
        } else {
          setStatus("available");
        }
      } catch (err: unknown) {
        if (!mountedRef.current) return;
        if (manual) {
          setStatus("error");
          setError(err instanceof Error ? err.message : "Update check failed");
        } else {
          setStatus("idle");
        }
      } finally {
        busyRef.current = false;
      }
    },
    [disabled, runDownload],
  );

  const downloadUpdate = useCallback(async () => {
    const update = pendingUpdateRef.current;
    if (!update || busyRef.current) return;
    busyRef.current = true;
    try {
      await runDownload(update, false);
    } finally {
      busyRef.current = false;
    }
  }, [runDownload]);

  const installAndRestart = useCallback(async () => {
    const update = pendingUpdateRef.current;
    if (!update || busyRef.current) return;
    busyRef.current = true;
    setStatus("installing");
    setError(null);
    try {
      await update.install();
      await relaunch();
    } catch (err: unknown) {
      if (!mountedRef.current) return;
      setStatus("error");
      setError(err instanceof Error ? err.message : "Update install failed");
    } finally {
      busyRef.current = false;
    }
  }, []);

  const dismissBanner = useCallback(() => setBannerDismissed(true), []);

  useEffect(() => {
    if (
      disabled ||
      disableSchedule ||
      !isTauriRuntime() ||
      import.meta.env.DEV
    ) {
      return;
    }
    const initialTimer = window.setTimeout(
      () => void checkForUpdates(false),
      INITIAL_CHECK_DELAY_MS,
    );
    const intervalTimer = window.setInterval(
      () => void checkForUpdates(false),
      CHECK_INTERVAL_MS,
    );
    return () => {
      window.clearTimeout(initialTimer);
      window.clearInterval(intervalTimer);
    };
  }, [checkForUpdates, disableSchedule, disabled]);

  return {
    status,
    availableVersion,
    progress,
    autoDownload,
    error,
    bannerDismissed,
    setAutoDownload,
    checkForUpdates,
    downloadUpdate,
    installAndRestart,
    dismissBanner,
  };
}
