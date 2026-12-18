import { beforeEach, describe, expect, it } from "vitest";
import { saveAlarmTemplates } from "../../alarm-templates/api/alarm-templates-api";
import {
  dismissAlarmPopup,
  fetchAlarmPopupPayload,
  loadAlarmPopupPayload,
} from "./alarm-popup-api";

describe("alarm-popup-api", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("returns null when no templates exist", () => {
    expect(loadAlarmPopupPayload("missing")).toBeNull();
  });

  it("loads popup payload for a stored template id", async () => {
    saveAlarmTemplates([
      {
        id: "tpl-custom",
        alarmTime: "10:45",
        snoozeMinutes: 10,
        isEnabled: true,
        weekdays: [],
        todos: [
          { id: "t1", label: "Pitch" },
          { id: "t2", label: "Pen" },
        ],
      },
    ]);

    const payload = loadAlarmPopupPayload("tpl-custom", "2026-12-18T10:45");
    expect(payload?.timeLabel).toBe("10:45 AM");
    expect(payload?.snoozeMinutes).toBe(10);
    expect(payload?.todos).toHaveLength(2);
    expect(payload?.scheduledFor).toBe("2026-12-18T10:45");

    const fetched = await fetchAlarmPopupPayload(
      "tpl-custom",
      "2026-12-18T10:45",
    );
    expect(fetched?.templateId).toBe("tpl-custom");
  });

  it("resolves safely outside Tauri when dismissing", async () => {
    await expect(
      dismissAlarmPopup("snooze", "tpl-custom", {
        scheduledFor: "2026-12-18T10:45",
      }),
    ).resolves.toBeUndefined();
  });
});
