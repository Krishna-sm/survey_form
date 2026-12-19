import type { AppUpdaterState } from "./hooks/use-app-updater";

const noop = () => {};
const asyncNoop = async () => {};

/** Shared fixture factory for updater tests and Storybook stories. */
export function makeUpdaterState(
  overrides: Partial<AppUpdaterState> = {},
): AppUpdaterState {
  return {
    status: "idle",
    availableVersion: null,
    progress: null,
    autoDownload: true,
    error: null,
    bannerDismissed: false,
    setAutoDownload: noop,
    checkForUpdates: asyncNoop,
    downloadUpdate: asyncNoop,
    installAndRestart: asyncNoop,
    dismissBanner: noop,
    ...overrides,
  };
}
