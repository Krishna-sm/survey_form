import { beforeEach, describe, expect, it } from "vitest";
import { formatAlarmTime } from "../types/alarm-template";
import {
  getAlarmTemplateById,
  loadAlarmTemplates,
  saveAlarmTemplates,
} from "./alarm-templates-api";

describe("alarm-templates-api", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("formats 24h alarm times cleanly", () => {
    expect(formatAlarmTime("10:45")).toBe("10:45 AM");
    expect(formatAlarmTime("00:05")).toBe("12:05 AM");
    expect(formatAlarmTime("14:30")).toBe("02:30 PM");
  });

  it("returns empty array when storage is empty and persists updates", () => {
    expect(loadAlarmTemplates()).toEqual([]);

    const updated = [
      {
        id: "tpl-custom",
        alarmTime: "16:00",
        snoozeMinutes: 5,
        isEnabled: true,
        todos: [{ id: "t1", label: "Notebook" }],
      },
    ];
    saveAlarmTemplates(updated);

    expect(loadAlarmTemplates()).toEqual(updated);
    expect(getAlarmTemplateById("tpl-custom")?.alarmTime).toBe("16:00");

    saveAlarmTemplates([]);
    expect(loadAlarmTemplates()).toEqual([]);
  });
});
