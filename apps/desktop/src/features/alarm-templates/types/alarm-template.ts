export interface AlarmTodo {
  id: string;
  label: string;
}

export interface AlarmTemplateItem {
  id: string;
  /** 24-hour time string, e.g. "10:45" */
  alarmTime: string;
  snoozeMinutes: number;
  isEnabled: boolean;
  todos: AlarmTodo[];
}

export type AlarmTemplateDraft = Omit<AlarmTemplateItem, "id" | "isEnabled"> & {
  id?: string;
  isEnabled?: boolean;
};

/** Format 24h "HH:MM" into display label like "10:45 AM". */
export function formatAlarmTime(time24: string): string {
  const [rawHour = "0", rawMinute = "00"] = time24.split(":");
  const hour24 = Number.parseInt(rawHour, 10);
  if (Number.isNaN(hour24)) return time24;
  const period = hour24 >= 12 ? "PM" : "AM";
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return `${String(hour12).padStart(2, "0")}:${rawMinute.padStart(2, "0")} ${period}`;
}

export const DEFAULT_ALARM_TEMPLATES: AlarmTemplateItem[] = [
  {
    id: "tpl-meeting-11am",
    alarmTime: "10:45",
    snoozeMinutes: 10,
    isEnabled: true,
    todos: [
      { id: "todo-pitch", label: "Pitch" },
      { id: "todo-pen", label: "Pen" },
      { id: "todo-laptop", label: "Laptop" },
      { id: "todo-notepad", label: "Notepad" },
    ],
  },
  {
    id: "tpl-standup",
    alarmTime: "09:30",
    snoozeMinutes: 10,
    isEnabled: false,
    todos: [
      { id: "todo-notes", label: "Sprint notes" },
      { id: "todo-headset", label: "Headset" },
    ],
  },
];
