import { DATE_PATTERNS, getCurrentTime } from "@survey-form/lib/date";
import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import { APP_SEMVER } from "../../../utils/app-metadata";
import { isTauriRuntime } from "../../alarm-templates/api/alarm-templates-api";
import type {
  InstallLocationValidation,
  InstallProgressState,
  InstallerBootstrapState,
} from "../types/installer";

const STORAGE_KEY = "daily-survey.installer.v1";

export const DEFAULT_TERMS_TEXT = `Daily Survey — Software License and Terms of Use

1. Acceptance of Terms
By installing or using Daily Survey, you agree to these Terms and Conditions.

2. Local-First Data & Privacy
All alarm schedules, checklists, settings, and completion history are stored locally on your device in an SQLite database. Daily Survey does not upload your responses or personal data to external servers.

3. Notifications & Reminders
Scheduled alarm alerts and snooze notifications rely on operating system notification and window permissions enabled on your device.

4. Disclaimer of Warranty
This software is provided "as is", without warranty of any kind, express or implied.`;

export const DEFAULT_WEB_INSTALL_PATH = "/Applications/Daily Survey.app";

interface StoredInstallerState {
  setupCompleted: boolean;
  installLocation: string;
  termsAcceptedAt: string | null;
}

function loadLocalInstallerState(): StoredInstallerState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredInstallerState>;
    return {
      setupCompleted: Boolean(parsed.setupCompleted),
      installLocation:
        typeof parsed.installLocation === "string" &&
        parsed.installLocation.trim()
          ? parsed.installLocation
          : DEFAULT_WEB_INSTALL_PATH,
      termsAcceptedAt:
        typeof parsed.termsAcceptedAt === "string"
          ? parsed.termsAcceptedAt
          : null,
    };
  } catch {
    return null;
  }
}

function saveLocalInstallerState(state: StoredInstallerState): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export async function fetchInstallerState(): Promise<InstallerBootstrapState> {
  if (!isTauriRuntime()) {
    const stored = loadLocalInstallerState();
    return {
      setupCompleted: stored?.setupCompleted ?? false,
      defaultLocation: DEFAULT_WEB_INSTALL_PATH,
      installLocation: stored?.installLocation ?? DEFAULT_WEB_INSTALL_PATH,
      termsAcceptedAt: stored?.termsAcceptedAt ?? null,
      appVersion: APP_SEMVER,
      termsText: DEFAULT_TERMS_TEXT,
    };
  }

  return invoke<InstallerBootstrapState>("get_installer_state");
}

export async function validateInstallLocation(
  location: string,
): Promise<InstallLocationValidation> {
  const trimmed = location.trim();
  if (!isTauriRuntime()) {
    if (!trimmed) {
      return {
        valid: false,
        normalizedPath: "",
        error: "Choose an install location.",
      };
    }
    if (!trimmed.startsWith("/") && !/^[A-Za-z]:[\\/]/.test(trimmed)) {
      return {
        valid: false,
        normalizedPath: trimmed,
        error: "Enter a full folder path.",
      };
    }
    return {
      valid: true,
      normalizedPath: trimmed,
      error: null,
    };
  }

  return invoke<InstallLocationValidation>("validate_install_location", {
    location,
  });
}

export async function pickInstallLocation(): Promise<string | null> {
  if (!isTauriRuntime()) {
    return DEFAULT_WEB_INSTALL_PATH;
  }
  return invoke<string | null>("pick_install_location");
}

export async function subscribeInstallProgress(
  onProgress: (progress: InstallProgressState) => void,
): Promise<() => void> {
  if (!isTauriRuntime()) {
    return () => {};
  }
  return listen<InstallProgressState>("installer://progress", (event) => {
    onProgress(event.payload);
  });
}

export async function executeInstallation(
  location: string,
  acceptedTerms: boolean,
  onSimulatedProgress?: (progress: InstallProgressState) => void,
): Promise<InstallerBootstrapState> {
  if (!acceptedTerms) {
    throw new Error("Accept the Terms and Conditions to continue.");
  }

  const validation = await validateInstallLocation(location);
  if (!validation.valid) {
    throw new Error(validation.error ?? "Invalid install location.");
  }

  if (!isTauriRuntime()) {
    const steps: InstallProgressState[] = [
      {
        percent: 20,
        statusLabel: "Preparing setup...",
        detail: validation.normalizedPath,
      },
      {
        percent: 60,
        statusLabel: "Configuring install location...",
        detail: validation.normalizedPath,
      },
      {
        percent: 90,
        statusLabel: "Setting up local storage...",
        detail: "SQLite database ready",
      },
      {
        percent: 100,
        statusLabel: "Installation complete",
        detail: validation.normalizedPath,
      },
    ];

    for (const step of steps) {
      onSimulatedProgress?.(step);
      await new Promise((resolve) => setTimeout(resolve, 60));
    }

    const saved: StoredInstallerState = {
      setupCompleted: true,
      installLocation: validation.normalizedPath,
      termsAcceptedAt: getCurrentTime(DATE_PATTERNS.DATETIME_ISO),
    };
    saveLocalInstallerState(saved);

    return {
      setupCompleted: true,
      defaultLocation: DEFAULT_WEB_INSTALL_PATH,
      installLocation: validation.normalizedPath,
      termsAcceptedAt: saved.termsAcceptedAt,
      appVersion: APP_SEMVER,
      termsText: DEFAULT_TERMS_TEXT,
    };
  }

  return invoke<InstallerBootstrapState>("run_installation", {
    location: validation.normalizedPath,
    acceptedTerms,
  });
}
