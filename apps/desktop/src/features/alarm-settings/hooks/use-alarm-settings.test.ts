import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { useAlarmSettings } from "./use-alarm-settings";

describe("useAlarmSettings", () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.removeAttribute("data-theme");
  });

  it("updates appearance, notification, default snooze, and default notes", () => {
    const { result } = renderHook(() => useAlarmSettings());

    expect(result.current.settings.theme).toBe("system");
    expect(result.current.settings.notificationsEnabled).toBe(true);
    expect(result.current.settings.defaultSnoozeMinutes).toBeNull();
    expect(result.current.settings.defaultNotes).toEqual([]);

    act(() => {
      result.current.setTheme("dark");
      result.current.setNotificationsEnabled(false);
      result.current.setDefaultSnoozeMinutes(10);
      result.current.addDefaultNote("Headset");
    });

    expect(result.current.settings.theme).toBe("dark");
    expect(document.documentElement).toHaveAttribute("data-theme", "dark");
    expect(result.current.settings.notificationsEnabled).toBe(false);
    expect(result.current.settings.defaultSnoozeMinutes).toBe(10);
    expect(result.current.settings.defaultNotes).toHaveLength(1);

    const addedId = result.current.settings.defaultNotes[0]?.id ?? "";
    act(() => {
      result.current.removeDefaultNote(addedId);
    });
    expect(result.current.settings.defaultNotes).toEqual([]);
  });
});
