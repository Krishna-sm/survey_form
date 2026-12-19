export type DayOfWeek = "MON" | "TUE" | "WED" | "THU" | "FRI" | "SAT" | "SUN";

export type FieldType = "checkbox" | "text" | "rating";

export interface TemplateField {
  id: string;
  templateId: string;
  label: string;
  fieldType: FieldType;
  isRequired: boolean;
  sortOrder: number;
}

export interface AlarmTemplate {
  id: string;
  title: string;
  description?: string;
  /** 24-hour "HH:MM" string, e.g. "10:45" */
  alarmTime: string;
  days: DayOfWeek[];
  isEnabled: boolean;
  snoozeMinutes: number | null;
  fields: TemplateField[];
  createdAt: string;
}

export type RecordStatus = "COMPLETED" | "SNOOZED" | "DISMISSED";

export type AnswerValue = boolean | string | number;

export interface SurveyRecord {
  id: string;
  templateId: string;
  templateTitle: string;
  scheduledDate: string;
  triggeredAt: string;
  submittedAt: string | null;
  status: RecordStatus;
  answers: Record<string, AnswerValue>;
}
