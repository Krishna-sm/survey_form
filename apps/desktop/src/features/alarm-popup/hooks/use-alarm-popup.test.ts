import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { dismissAlarmPopup } from "../api/alarm-popup-api";
import { useAlarmPopup } from "./use-alarm-popup";

vi.mock("../api/alarm-popup-api", () => ({
  dismissAlarmPopup: vi.fn(),
}));

const mockedDismissAlarmPopup = vi.mocked(dismissAlarmPopup);

const PAYLOAD = {
  templateId: "tpl-1",
  timeLabel: "10:45 AM",
  snoozeMinutes: 10,
  scheduledFor: "2026-12-19T10:45",
  todos: [
    { id: "t1", label: "Pitch" },
    { id: "t2", label: "Pen" },
  ],
};

function createDeferred<T>() {
  let resolve!: (value: T | PromiseLike<T>) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

describe("useAlarmPopup", () => {
  beforeEach(() => {
    mockedDismissAlarmPopup.mockReset();
    mockedDismissAlarmPopup.mockResolvedValue(undefined);
  });

  it("toggles todo checked state and fires snooze callback", async () => {
    const onDismissed = vi.fn();
    const { result } = renderHook(() => useAlarmPopup(PAYLOAD, onDismissed));

    act(() => {
      result.current.toggleTodo("t1", true);
    });
    expect(result.current.checkedIds).toEqual(["t1"]);

    await act(async () => {
      await result.current.snooze();
    });
    expect(result.current.dismissedAction).toBe("snooze");
    expect(mockedDismissAlarmPopup).toHaveBeenCalledTimes(1);
    expect(mockedDismissAlarmPopup).toHaveBeenCalledWith("snooze", "tpl-1", {
      scheduledFor: "2026-12-19T10:45",
    });
    expect(onDismissed).toHaveBeenCalledWith("snooze", ["t1"]);
  });

  it("fires complete callback with checked items and trimmed note", async () => {
    const onDismissed = vi.fn();
    const { result } = renderHook(() => useAlarmPopup(PAYLOAD, onDismissed));

    act(() => {
      result.current.toggleTodo("t2", true);
      result.current.setNote("  Follow up on slides  ");
    });

    await act(async () => {
      await result.current.complete();
    });
    expect(result.current.dismissedAction).toBe("complete");
    expect(mockedDismissAlarmPopup).toHaveBeenCalledTimes(1);
    expect(mockedDismissAlarmPopup).toHaveBeenCalledWith("complete", "tpl-1", {
      scheduledFor: "2026-12-19T10:45",
      checkedItems: [{ id: "t2", label: "Pen" }],
      note: "Follow up on slides",
    });
    expect(onDismissed).toHaveBeenCalledWith(
      "complete",
      ["t2"],
      "Follow up on slides",
    );
  });

  it("blocks concurrent and repeat dismissal calls while in flight", async () => {
    const deferred = createDeferred<void>();
    mockedDismissAlarmPopup.mockReturnValueOnce(deferred.promise);
    const onDismissed = vi.fn();
    const { result } = renderHook(() => useAlarmPopup(PAYLOAD, onDismissed));

    await act(async () => {
      const first = result.current.complete();
      const second = result.current.complete();
      const third = result.current.snooze();
      result.current.toggleTodo("t1", true);
      result.current.setNote("Blocked while dismissing");
      deferred.resolve();
      await Promise.all([first, second, third]);
    });

    expect(mockedDismissAlarmPopup).toHaveBeenCalledTimes(1);
    expect(onDismissed).toHaveBeenCalledTimes(1);
    expect(onDismissed).toHaveBeenCalledWith("complete", [], undefined);
    expect(result.current.checkedIds).toEqual([]);
    expect(result.current.note).toBe("");
  });

  it("resets dismissing state so the user can retry if dismissal fails", async () => {
    mockedDismissAlarmPopup.mockRejectedValueOnce(new Error("IPC error"));
    const onDismissed = vi.fn();
    const { result } = renderHook(() => useAlarmPopup(PAYLOAD, onDismissed));

    await act(async () => {
      await expect(result.current.snooze()).rejects.toThrow("IPC error");
    });

    expect(result.current.dismissedAction).toBeNull();
    expect(onDismissed).not.toHaveBeenCalled();

    await act(async () => {
      await result.current.snooze();
    });
    expect(mockedDismissAlarmPopup).toHaveBeenCalledTimes(2);
    expect(result.current.dismissedAction).toBe("snooze");
    expect(onDismissed).toHaveBeenCalledWith("snooze", []);
  });
});
