import type { AlarmTodo } from "../../alarm-templates/types/alarm-template";

export type AppearanceMode = "system" | "light" | "dark";

export type SnoozeOption = 5 | 10 | 15;

export const SNOOZE_OPTIONS: readonly SnoozeOption[] = [5, 10, 15];

export const SNOOZE_LABELS: Record<string, string> = {
  none: "None",
  "5": "5 min",
  "10": "10 min",
  "15": "15 min",
};

export interface AppSettings {
  theme: AppearanceMode;
  notificationsEnabled: boolean;
  defaultSnoozeMinutes: SnoozeOption | null;
  defaultNotes: AlarmTodo[];
}

export const DEFAULT_APP_SETTINGS: AppSettings = {
  theme: "system",
  notificationsEnabled: true,
  defaultSnoozeMinutes: null,
  defaultNotes: [],
};
