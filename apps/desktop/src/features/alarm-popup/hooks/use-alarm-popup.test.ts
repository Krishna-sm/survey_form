import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useAlarmPopup } from "./use-alarm-popup";

const PAYLOAD = {
  templateId: "tpl-1",
  timeLabel: "10:45 AM",
  snoozeMinutes: 10,
  todos: [
    { id: "t1", label: "Pitch" },
    { id: "t2", label: "Pen" },
  ],
};

describe("useAlarmPopup", () => {
  it("toggles todo checked state and fires snooze / complete callbacks", async () => {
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
    expect(onDismissed).toHaveBeenCalledWith("snooze", ["t1"]);

    await act(async () => {
      await result.current.complete();
    });
    expect(result.current.dismissedAction).toBe("complete");
    expect(onDismissed).toHaveBeenCalledWith("complete", ["t1"]);
  });
});
