import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { DailyLog } from "../types/daily-logs";
import { useDailyLogs } from "./use-daily-logs";

const SEED_LOG: DailyLog = {
  logDate: "2026-12-23",
  items: [
    { id: "item-1", label: "Fixed alarm wake issue", isDone: true },
    { id: "item-2", label: "Drafted Daily Logs plan", isDone: false },
  ],
  summary: "Wrapped up alarm wake checks.",
  createdAt: "2026-12-23T06:00:00.000Z",
  updatedAt: "2026-12-23T07:30:00.000Z",
};

describe("useDailyLogs", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("auto-saves immediately when adding, toggling, or removing log entries", async () => {
    const { result } = renderHook(() =>
      useDailyLogs({ logDate: SEED_LOG.logDate, initialLog: SEED_LOG }),
    );

    expect(result.current.isLoading).toBe(false);
    expect(result.current.hasSavedLog).toBe(true);

    await act(async () => {
      result.current.addItem("  Review PR #38  ");
      await Promise.resolve();
    });
    expect(result.current.items).toHaveLength(3);
    expect(result.current.items[2]?.label).toBe("Review PR #38");
    expect(result.current.lastSavedAt).toMatch(/^\d{4}-\d{2}-\d{2}T.*Z$/);

    await act(async () => {
      result.current.toggleItem("item-2");
      await Promise.resolve();
    });
    expect(result.current.items[1]?.isDone).toBe(true);

    await act(async () => {
      result.current.removeItem("item-1");
      await Promise.resolve();
    });
    expect(result.current.items).toHaveLength(2);
  });

  it("debounces auto-save on summary keyup and persists RFC-3339 UTC timestamps", async () => {
    vi.useFakeTimers();

    const { result } = renderHook(() =>
      useDailyLogs({
        logDate: "2026-12-23",
        initialLog: null,
        autoSaveDelayMs: 250,
      }),
    );

    expect(result.current.hasSavedLog).toBe(false);

    act(() => {
      result.current.setSummary("All checks green.");
      result.current.handleSummaryKeyUp();
    });

    expect(result.current.isPendingSave).toBe(true);
    expect(result.current.hasSavedLog).toBe(false);

    await act(async () => {
      await vi.advanceTimersByTimeAsync(250);
    });

    expect(result.current.isPendingSave).toBe(false);
    expect(result.current.isSaving).toBe(false);
    expect(result.current.hasSavedLog).toBe(true);
    expect(result.current.savedLog?.summary).toBe("All checks green.");
    expect(result.current.savedLog?.createdAt).toMatch(/Z$/);
    expect(result.current.savedLog?.updatedAt).toMatch(/Z$/);
  });
});
