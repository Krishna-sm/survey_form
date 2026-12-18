export interface AlarmTodo {
  id: string;
  label: string;
}

export interface AlarmTemplateItem {
  id: string;
  /** 24-hour time string formatted as DATE_PATTERNS.TIME_24H ("HH:mm") */
  alarmTime: string;
  snoozeMinutes: number;
  isEnabled: boolean;
  todos: AlarmTodo[];
}

export type AlarmTemplateDraft = Omit<AlarmTemplateItem, "id" | "isEnabled"> & {
  id?: string;
  isEnabled?: boolean;
};
