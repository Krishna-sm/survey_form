import { act, renderHook } from "@testing-library/react";
import type { DownloadEvent, Update } from "@tauri-apps/plugin-updater";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useAppUpdater } from "./use-app-updater";

const checkMock = vi.fn<() => Promise<Update | null>>();
const relaunchMock = vi.fn<() => Promise<void>>();

vi.mock("@tauri-apps/plugin-updater", () => ({
  check: () => checkMock(),
}));

vi.mock("@tauri-apps/plugin-process", () => ({
  relaunch: () => relaunchMock(),
}));

function createMockUpdate(
  overrides: Partial<Update> & {
    downloadImpl?: (onEvent?: (event: DownloadEvent) => void) => Promise<void>;
    installImpl?: () => Promise<void>;
    closeImpl?: () => Promise<void>;
  } = {},
): Update {
  const {
    downloadImpl = async (onEvent) => {
      onEvent?.({ event: "Started", data: { contentLength: 100 } });
      onEvent?.({ event: "Progress", data: { chunkLength: 40 } });
      onEvent?.({ event: "Progress", data: { chunkLength: 60 } });
      onEvent?.({ event: "Finished" });
    },
    installImpl = async () => {},
    closeImpl = async () => {},
    ...rest
  } = overrides;

  return {
    available: true,
    currentVersion: "0.1.1",
    version: "0.1.2",
    body: "Bug fixes and improvements",
    rawJson: {},
    rid: 1,
    download: vi.fn(downloadImpl),
    install: vi.fn(installImpl),
    downloadAndInstall: vi.fn(async () => {}),
    close: vi.fn(closeImpl),
    ...rest,
  } as unknown as Update;
}

describe("useAppUpdater", () => {
  beforeEach(() => {
    window.localStorage.clear();
    Object.defineProperty(window, "__TAURI_INTERNALS__", {
      value: {},
      configurable: true,
    });
    checkMock.mockReset();
    relaunchMock.mockReset();
    relaunchMock.mockResolvedValue(undefined);
  });

  afterEach(() => {
    Reflect.deleteProperty(window, "__TAURI_INTERNALS__");
  });

  it("reports up-to-date when check returns null", async () => {
    checkMock.mockResolvedValueOnce(null);
    const { result } = renderHook(() =>
      useAppUpdater({ disableSchedule: true }),
    );

    await act(async () => {
      await result.current.checkForUpdates(true);
    });

    expect(result.current.status).toBe("up-to-date");
    expect(result.current.availableVersion).toBeNull();
  });

  it("downloads in the background automatically and marks update ready", async () => {
    const update = createMockUpdate();
    checkMock.mockResolvedValueOnce(update);

    const { result } = renderHook(() =>
      useAppUpdater({ disableSchedule: true }),
    );

    await act(async () => {
      await result.current.checkForUpdates(false);
    });

    expect(update.download).toHaveBeenCalledTimes(1);
    expect(result.current.status).toBe("ready");
    expect(result.current.availableVersion).toBe("0.1.2");
    expect(result.current.progress).toBe(100);
  });

  it("waits for manual download when autoDownload is turned off", async () => {
    const update = createMockUpdate();
    checkMock.mockResolvedValueOnce(update);

    const { result } = renderHook(() =>
      useAppUpdater({ disableSchedule: true }),
    );

    act(() => {
      result.current.setAutoDownload(false);
    });

    expect(
      window.localStorage.getItem("daily-survey.auto-update-download"),
    ).toBe("false");

    await act(async () => {
      await result.current.checkForUpdates(true);
    });

    expect(result.current.status).toBe("available");
    expect(update.download).not.toHaveBeenCalled();

    await act(async () => {
      await result.current.downloadUpdate();
    });

    expect(update.download).toHaveBeenCalledTimes(1);
    expect(result.current.status).toBe("ready");
  });

  it("installs the downloaded update and relaunches the app", async () => {
    const update = createMockUpdate();
    checkMock.mockResolvedValueOnce(update);

    const { result } = renderHook(() =>
      useAppUpdater({ disableSchedule: true }),
    );

    await act(async () => {
      await result.current.checkForUpdates(true);
    });

    await act(async () => {
      await result.current.installAndRestart();
    });

    expect(update.install).toHaveBeenCalledTimes(1);
    expect(relaunchMock).toHaveBeenCalledTimes(1);
  });

  it("surfaces errors for manual checks but stays idle on background failures", async () => {
    checkMock.mockRejectedValueOnce(new Error("Network offline"));
    const { result } = renderHook(() =>
      useAppUpdater({ disableSchedule: true }),
    );

    await act(async () => {
      await result.current.checkForUpdates(false);
    });
    expect(result.current.status).toBe("idle");
    expect(result.current.error).toBeNull();

    checkMock.mockRejectedValueOnce(new Error("Network offline"));
    await act(async () => {
      await result.current.checkForUpdates(true);
    });
    expect(result.current.status).toBe("error");
    expect(result.current.error).toBe("Network offline");
  });

  it("falls back to available when silent background download fails", async () => {
    const update = createMockUpdate({
      downloadImpl: async () => {
        throw new Error("Connection reset");
      },
    });
    checkMock.mockResolvedValueOnce(update);

    const { result } = renderHook(() =>
      useAppUpdater({ disableSchedule: true }),
    );

    await act(async () => {
      await result.current.checkForUpdates(false);
    });

    expect(result.current.status).toBe("available");
    expect(result.current.error).toBeNull();
  });

  it("can dismiss the update banner without clearing ready state", async () => {
    const update = createMockUpdate();
    checkMock.mockResolvedValueOnce(update);

    const { result } = renderHook(() =>
      useAppUpdater({ disableSchedule: true }),
    );

    await act(async () => {
      await result.current.checkForUpdates(true);
    });

    act(() => {
      result.current.dismissBanner();
    });

    expect(result.current.bannerDismissed).toBe(true);
    expect(result.current.status).toBe("ready");
  });

  it("downloads instead of falsely marking ready when re-checking after enabling autoDownload", async () => {
    const first = createMockUpdate();
    const second = createMockUpdate();
    checkMock.mockResolvedValueOnce(first).mockResolvedValueOnce(second);

    const { result } = renderHook(() =>
      useAppUpdater({ disableSchedule: true }),
    );

    act(() => {
      result.current.setAutoDownload(false);
    });

    await act(async () => {
      await result.current.checkForUpdates(true);
    });
    expect(result.current.status).toBe("available");
    expect(first.download).not.toHaveBeenCalled();

    act(() => {
      result.current.setAutoDownload(true);
    });

    await act(async () => {
      await result.current.checkForUpdates(true);
    });
    expect(second.close).toHaveBeenCalledTimes(1);
    expect(first.download).toHaveBeenCalledTimes(1);
    expect(result.current.status).toBe("ready");
  });
});
