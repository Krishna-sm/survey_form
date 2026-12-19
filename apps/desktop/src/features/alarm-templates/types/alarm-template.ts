import type { Weekday } from "@survey-form/lib/date";

export const DEFAULT_REPEAT_DAYS: Weekday[] = [
  "mon",
  "tue",
  "wed",
  "thu",
  "fri",
  "sat",
];

export interface AlarmTodo {
  id: string;
  label: string;
}

export interface AlarmTemplateItem {
  id: string;
  /** 24-hour time string formatted as DATE_PATTERNS.TIME_24H ("HH:mm") */
  alarmTime: string;
  snoozeMinutes: number | null;
  isEnabled: boolean;
  /** Recurring weekdays (empty when not repeating by weekday) */
  weekdays: Weekday[];
  todos: AlarmTodo[];
}

export type AlarmTemplateDraft = Omit<
  AlarmTemplateItem,
  "id" | "isEnabled" | "weekdays"
> & {
  id?: string;
  isEnabled?: boolean;
  weekdays?: Weekday[];
};
