import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import type { AlarmTemplateItem } from "../types/alarm-template";
import { useAlarmTemplates } from "./use-alarm-templates";

const SEED: AlarmTemplateItem[] = [
  {
    id: "tpl-1",
    alarmTime: "10:45",
    snoozeMinutes: 10,
    isEnabled: true,
    weekdays: ["mon", "tue", "wed", "thu", "fri"],
    todos: [{ id: "t1", label: "Pitch" }],
  },
];

describe("useAlarmTemplates", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("toggles an alarm template ON/OFF", () => {
    const { result } = renderHook(() => useAlarmTemplates(SEED));

    act(() => {
      result.current.toggleTemplate("tpl-1", false);
    });

    expect(result.current.templates[0]?.isEnabled).toBe(false);
  });

  it("creates and deletes an alarm template", () => {
    const { result } = renderHook(() => useAlarmTemplates(SEED));

    act(() => {
      result.current.saveTemplate({
        alarmTime: "11:00",
        snoozeMinutes: 10,
        weekdays: ["wed", "mon"],
        todos: [
          { id: "a", label: "Pen" },
          { id: "b", label: "Laptop" },
        ],
      });
    });

    expect(result.current.templates).toHaveLength(2);
    expect(result.current.templates[0]?.alarmTime).toBe("11:00");
    expect(result.current.templates[0]?.weekdays).toEqual(["mon", "wed"]);

    const createdId = result.current.templates[0]?.id ?? "";
    act(() => {
      result.current.deleteTemplate(createdId);
    });

    expect(result.current.templates).toHaveLength(1);
  });
});
