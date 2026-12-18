import { beforeEach, describe, expect, it } from "vitest";
import {
  applyAppearance,
  fetchAppSettings,
  normalizeAppSettings,
  saveAppSettings,
} from "./alarm-settings-api";

describe("alarm-settings-api", () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.removeAttribute("data-theme");
    document.documentElement.classList.remove("dark");
  });

  it("loads default settings and persists normalized updates in localStorage", async () => {
    const initial = await fetchAppSettings();
    expect(initial).toEqual({
      theme: "system",
      notificationsEnabled: true,
      defaultSnoozeMinutes: null,
      defaultNotes: [],
    });

    const saved = await saveAppSettings({
      theme: "dark",
      notificationsEnabled: false,
      defaultSnoozeMinutes: 15,
      defaultNotes: [
        { id: "", label: "  Water bottle  " },
        { id: "note-2", label: "   " },
      ],
    });

    expect(saved.theme).toBe("dark");
    expect(saved.notificationsEnabled).toBe(false);
    expect(saved.defaultSnoozeMinutes).toBe(15);
    expect(saved.defaultNotes).toHaveLength(1);
    expect(saved.defaultNotes[0]?.label).toBe("Water bottle");
    expect(saved.defaultNotes[0]?.id).toBeTruthy();

    const reloaded = await fetchAppSettings();
    expect(reloaded).toEqual(saved);
  });

  it("normalizes out-of-range theme and snooze values safely", () => {
    const normalized = normalizeAppSettings({
      theme: "sepia" as unknown as "light",
      defaultSnoozeMinutes: 99 as unknown as 10,
    });
    expect(normalized.theme).toBe("system");
    expect(normalized.defaultSnoozeMinutes).toBeNull();
  });

  it("applies light and dark theme attributes on documentElement", () => {
    expect(applyAppearance("dark")).toBe("dark");
    expect(document.documentElement).toHaveAttribute("data-theme", "dark");
    expect(document.documentElement).toHaveClass("dark");

    expect(applyAppearance("light")).toBe("light");
    expect(document.documentElement).toHaveAttribute("data-theme", "light");
    expect(document.documentElement).not.toHaveClass("dark");
  });
});
