import type { AlarmTodo } from "../../alarm-templates/types/alarm-template";

export interface HistoryEntry {
  id: string;
  templateId: string;
  /** 24-hour time string formatted as DATE_PATTERNS.TIME_24H ("HH:mm") */
  alarmTime: string;
  /** Local occurrence slot string (e.g. "2026-12-18T10:45") */
  scheduledFor: string;
  checkedItems: AlarmTodo[];
  checklistItems: AlarmTodo[];
  status: string;
  completedAt: string;
  note?: string | null;
}

export interface HistoryDateGroup {
  dateIso: string;
  headingLabel: string;
  entries: HistoryEntry[];
}
