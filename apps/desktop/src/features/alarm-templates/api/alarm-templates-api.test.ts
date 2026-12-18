import { beforeEach, describe, expect, it } from "vitest";
import {
  createAlarmTemplateRecord,
  deleteAlarmTemplateRecord,
  fetchAlarmTemplates,
  getAlarmTemplateById,
  loadAlarmTemplates,
  saveAlarmTemplates,
  toggleAlarmTemplateRecord,
  updateAlarmTemplateRecord,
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
        weekdays: ["mon" as const, "fri" as const],
        todos: [{ id: "t1", label: "Notebook" }],
      },
    ];
    saveAlarmTemplates(updated);

    expect(loadAlarmTemplates()).toEqual(updated);
    expect(getAlarmTemplateById("tpl-custom")?.alarmTime).toBe("16:00");

    window.localStorage.setItem(
      "daily-survey.alarm-templates.v1",
      JSON.stringify([
        {
          id: "tpl-legacy",
          alarmTime: "08:00",
          snoozeMinutes: 10,
          isEnabled: true,
          todos: [],
        },
      ]),
    );
    expect(loadAlarmTemplates()).toEqual([
      {
        id: "tpl-legacy",
        alarmTime: "08:00",
        snoozeMinutes: 10,
        isEnabled: true,
        weekdays: [],
        todos: [],
      },
    ]);

    saveAlarmTemplates([]);
    expect(loadAlarmTemplates()).toEqual([]);
  });

  it("supports async CRUD helpers cleanly outside Tauri runtime", async () => {
    const created = await createAlarmTemplateRecord({
      alarmTime: "10:45",
      snoozeMinutes: 10,
      weekdays: ["mon", "fri"],
      todos: [{ id: "t1", label: "Pitch" }],
    });
    expect(created.alarmTime).toBe("10:45");

    const listed = await fetchAlarmTemplates();
    expect(listed).toHaveLength(1);

    const toggled = await toggleAlarmTemplateRecord(created.id, false);
    expect(toggled?.isEnabled).toBe(false);

    const updated = await updateAlarmTemplateRecord({
      id: created.id,
      alarmTime: "11:00",
      snoozeMinutes: 5,
      weekdays: ["tue"],
      todos: [],
    });
    expect(updated.alarmTime).toBe("11:00");
    expect(updated.weekdays).toEqual(["tue"]);

    await expect(deleteAlarmTemplateRecord(created.id)).resolves.toBe(true);
    await expect(fetchAlarmTemplates()).resolves.toEqual([]);
  });
});
