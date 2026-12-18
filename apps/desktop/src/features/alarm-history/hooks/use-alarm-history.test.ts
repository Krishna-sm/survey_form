import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { HistoryEntry } from "../types/alarm-history";
import { groupHistoryByDate, useAlarmHistory } from "./use-alarm-history";

const ENTRIES: HistoryEntry[] = [
  {
    id: "h-old",
    templateId: "tpl-1",
    alarmTime: "09:30",
    scheduledFor: "2026-12-17T09:30",
    checkedItems: [{ id: "t1", label: "Sprint notes" }],
    checklistItems: [{ id: "t1", label: "Sprint notes" }],
    status: "completed",
    completedAt: "2026-12-17T09:32:00",
  },
  {
    id: "h-new",
    templateId: "tpl-2",
    alarmTime: "10:45",
    scheduledFor: "2026-12-18T10:45",
    checkedItems: [{ id: "t2", label: "Pitch" }],
    checklistItems: [
      { id: "t2", label: "Pitch" },
      { id: "t3", label: "Pen" },
    ],
    status: "completed",
    completedAt: "2026-12-18T10:46:00",
  },
];

describe("useAlarmHistory", () => {
  it("groups history linearly newest-first by date and supports calendar filtering", () => {
    const { result } = renderHook(() => useAlarmHistory(ENTRIES));

    expect(result.current.groups.map((g) => g.dateIso)).toEqual([
      "2026-12-18",
      "2026-12-17",
    ]);
    expect(Array.from(result.current.markedDates).sort()).toEqual([
      "2026-12-17",
      "2026-12-18",
    ]);

    act(() => {
      result.current.setSelectedDate("2026-12-17");
    });
    expect(result.current.groups).toHaveLength(1);
    expect(result.current.groups[0]?.entries[0]?.id).toBe("h-old");

    act(() => {
      result.current.setSelectedDate(null);
    });
    expect(result.current.groups).toHaveLength(2);
    expect(groupHistoryByDate(ENTRIES, "2026-12-01")).toEqual([]);
  });
});
