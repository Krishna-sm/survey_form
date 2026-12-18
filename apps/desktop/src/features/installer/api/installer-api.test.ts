import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  DEFAULT_WEB_INSTALL_PATH,
  executeInstallation,
  fetchInstallerState,
  validateInstallLocation,
} from "./installer-api";

describe("installer-api", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("validates install location paths cleanly", async () => {
    const empty = await validateInstallLocation("   ");
    expect(empty.valid).toBe(false);
    expect(empty.error).toBeTruthy();

    const relative = await validateInstallLocation("Daily Survey");
    expect(relative.valid).toBe(false);

    const valid = await validateInstallLocation(DEFAULT_WEB_INSTALL_PATH);
    expect(valid.valid).toBe(true);
    expect(valid.normalizedPath).toBe(DEFAULT_WEB_INSTALL_PATH);
  });

  it("requires accepted terms and persists completed install state", async () => {
    await expect(
      executeInstallation(DEFAULT_WEB_INSTALL_PATH, false),
    ).rejects.toThrow("Accept the Terms and Conditions");

    const progressUpdates: number[] = [];
    const onProgress = vi.fn((p: { percent: number }) =>
      progressUpdates.push(p.percent),
    );

    const result = await executeInstallation(
      "/Users/test/Applications/Daily Survey.app",
      true,
      onProgress,
    );

    expect(result.setupCompleted).toBe(true);
    expect(result.installLocation).toBe(
      "/Users/test/Applications/Daily Survey.app",
    );
    expect(progressUpdates[progressUpdates.length - 1]).toBe(100);

    const reloaded = await fetchInstallerState();
    expect(reloaded.setupCompleted).toBe(true);
    expect(reloaded.installLocation).toBe(
      "/Users/test/Applications/Daily Survey.app",
    );
  });
});
