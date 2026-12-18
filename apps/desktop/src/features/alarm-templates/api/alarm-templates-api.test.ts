import { beforeEach, describe, expect, it } from "vitest";
import {
  getAlarmTemplateById,
  loadAlarmTemplates,
  saveAlarmTemplates,
} from "./alarm-templates-api";

describe("alarm-templates-api", () => {
  beforeEach(() => {
    window.localStorage.clear();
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
