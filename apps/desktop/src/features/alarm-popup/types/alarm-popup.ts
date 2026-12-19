import type { AlarmTodo } from "../../alarm-templates/types/alarm-template";

export type AlarmDismissAction = "snooze" | "complete";

export interface AlarmPopupPayload {
  templateId: string;
  timeLabel: string;
  snoozeMinutes: number | null;
  todos: AlarmTodo[];
  scheduledFor?: string;
}
