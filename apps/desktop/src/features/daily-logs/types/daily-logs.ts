export interface DailyLogItem {
  id: string;
  label: string;
  isDone: boolean;
}

export interface DailyLog {
  /** Standard ISO-8601 calendar date ("yyyy-MM-dd"). */
  logDate: string;
  items: DailyLogItem[];
  summary: string;
  /** Standard RFC-3339 / ISO-8601 UTC timestamp. */
  createdAt: string;
  /** Standard RFC-3339 / ISO-8601 UTC timestamp. */
  updatedAt: string;
}

export interface UpsertDailyLogInput {
  logDate: string;
  items: DailyLogItem[];
  summary: string;
}
