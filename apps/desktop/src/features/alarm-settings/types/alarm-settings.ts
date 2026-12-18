import type { AlarmTodo } from "../../alarm-templates/types/alarm-template";

export type AppearanceMode = "system" | "light" | "dark";

export type SnoozeOption = 5 | 10 | 15;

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
