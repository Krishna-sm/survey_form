import { beforeEach, describe, expect, it } from "vitest";
import type { HistoryEntry } from "../types/alarm-history";
import {
  fetchHistoryEntries,
  loadLocalHistoryEntries,
  saveLocalHistoryEntries,
} from "./alarm-history-api";

const SAMPLE: HistoryEntry[] = [
  {
    id: "h1",
    templateId: "tpl-1",
    alarmTime: "10:45",
    scheduledFor: "2026-12-18T10:45",
    checkedItems: [{ id: "t1", label: "Pitch" }],
    checklistItems: [
      { id: "t1", label: "Pitch" },
      { id: "t2", label: "Pen" },
    ],
    status: "completed",
    completedAt: "2026-12-18T10:46:00",
  },
  {
    id: "h2",
    templateId: "tpl-2",
    alarmTime: "09:30",
    scheduledFor: "2026-12-17T09:30",
    checkedItems: [],
    checklistItems: [{ id: "t3", label: "Headset" }],
    status: "completed",
    completedAt: "2026-12-17T09:31:00",
  },
];

describe("alarm-history-api", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("reads, writes, and filters local history entries cleanly outside Tauri", async () => {
    expect(loadLocalHistoryEntries()).toEqual([]);

    saveLocalHistoryEntries(SAMPLE);
    await expect(fetchHistoryEntries()).resolves.toEqual(SAMPLE);
    await expect(fetchHistoryEntries("tpl-2")).resolves.toEqual([SAMPLE[1]]);
  });
});
