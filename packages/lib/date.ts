import {
  format,
  getHours,
  getMinutes,
  isValid,
  parse,
  setHours,
  setMinutes,
  startOfDay,
} from "date-fns";

export const DATE_PATTERNS = {
  TIME_24H: "HH:mm",
  TIME_12H: "hh:mm a",
  DATE_ISO: "yyyy-MM-dd",
  DATETIME_ISO: "yyyy-MM-dd'T'HH:mm:ss",
  DISPLAY_DATE: "MMM d, yyyy",
  DISPLAY_DATETIME: "MMM d, yyyy hh:mm a",
} as const;

export type DatePattern =
  (typeof DATE_PATTERNS)[keyof typeof DATE_PATTERNS] | (string & {});
export type TimePeriod = "AM" | "PM";

export interface ParsedTime {
  hour12: number;
  minute: number;
  period: TimePeriod;
}

/** Parse a date/time string using a date-fns pattern; returns null when empty or invalid. */
export function parseDate(
  input: string,
  pattern: DatePattern = DATE_PATTERNS.TIME_24H,
  referenceDate: Date = startOfDay(new Date()),
): Date | null {
  if (!input.trim()) return null;
  const parsed = parse(input, pattern, referenceDate);
  return isValid(parsed) ? parsed : null;
}

/** Format a Date instance using any date-fns pattern. */
export function formatDate(
  date: Date,
  pattern: DatePattern = DATE_PATTERNS.DISPLAY_DATE,
): string {
  return format(date, pattern);
}

/** Return the current local time formatted with any date-fns pattern (defaults to "HH:mm"). */
export function getCurrentTime(
  pattern: DatePattern = DATE_PATTERNS.TIME_24H,
): string {
  return formatDate(new Date(), pattern);
}

/** Convert a date/time string from one date-fns pattern to another. */
export function formatDateInput(
  input: string,
  outputPattern: DatePattern = DATE_PATTERNS.TIME_12H,
  inputPattern: DatePattern = DATE_PATTERNS.TIME_24H,
): string {
  const parsed = parseDate(input, inputPattern);
  if (!parsed) return input;
  return format(parsed, outputPattern);
}

/** Parse a time string into 12-hour parts + AM/PM period; returns null if empty or invalid. */
export function parseTimeParts(
  input: string,
  inputPattern: DatePattern = DATE_PATTERNS.TIME_24H,
): ParsedTime | null {
  const parsed = parseDate(input, inputPattern);
  if (!parsed) return null;

  const hour24 = getHours(parsed);
  const minute = getMinutes(parsed);
  const period: TimePeriod = hour24 >= 12 ? "PM" : "AM";
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return { hour12, minute, period };
}

/** Format 12-hour parts + period into any date-fns output pattern (defaults to 24h "HH:mm"). */
export function formatTimeParts(
  hour12: number,
  minute: number,
  period: TimePeriod,
  outputPattern: DatePattern = DATE_PATTERNS.TIME_24H,
): string {
  const normalizedHour12 = ((hour12 - 1 + 12) % 12) + 1;
  const normalizedMin = ((minute % 60) + 60) % 60;
  let hour24 = normalizedHour12 % 12;
  if (period === "PM") hour24 += 12;

  const base = startOfDay(new Date());
  const date = setMinutes(setHours(base, hour24), normalizedMin);
  return format(date, outputPattern);
}

export type Weekday = "sun" | "mon" | "tue" | "wed" | "thu" | "fri" | "sat";

export interface WeekdayOption {
  key: Weekday;
  letter: string;
  shortLabel: string;
  label: string;
  dayIndex: 0 | 1 | 2 | 3 | 4 | 5 | 6;
}

export const WEEKDAY_OPTIONS: readonly WeekdayOption[] = [
  { key: "mon", letter: "M", shortLabel: "Mon", label: "Monday", dayIndex: 1 },
  { key: "tue", letter: "T", shortLabel: "Tue", label: "Tuesday", dayIndex: 2 },
  {
    key: "wed",
    letter: "W",
    shortLabel: "Wed",
    label: "Wednesday",
    dayIndex: 3,
  },
  {
    key: "thu",
    letter: "T",
    shortLabel: "Thu",
    label: "Thursday",
    dayIndex: 4,
  },
  { key: "fri", letter: "F", shortLabel: "Fri", label: "Friday", dayIndex: 5 },
  {
    key: "sat",
    letter: "S",
    shortLabel: "Sat",
    label: "Saturday",
    dayIndex: 6,
  },
  { key: "sun", letter: "S", shortLabel: "Sun", label: "Sunday", dayIndex: 0 },
];

const WEEKDAY_OPTION_BY_KEY = new Map(
  WEEKDAY_OPTIONS.map((option) => [option.key, option] as const),
);

const WEEKDAY_KEYS = new Set<string>(WEEKDAY_OPTIONS.map((o) => o.key));

/** Validate and normalize an arbitrary list of weekday keys into canonical Mon-Sun order. */
export function normalizeWeekdays(input: unknown): Weekday[] {
  if (!Array.isArray(input)) return [];
  const selected = new Set<Weekday>();
  for (const item of input) {
    if (typeof item === "string" && WEEKDAY_KEYS.has(item)) {
      selected.add(item as Weekday);
    }
  }
  return WEEKDAY_OPTIONS.filter((o) => selected.has(o.key)).map((o) => o.key);
}

/** Format recurring weekdays into a concise display label, or null when unscheduled. */
export function formatAlarmSchedule(
  weekdays: readonly Weekday[],
): string | null {
  const normalized = normalizeWeekdays(weekdays);
  if (normalized.length === 0) return null;
  if (normalized.length === WEEKDAY_OPTIONS.length) return "Every day";
  const joined = normalized.join(",");
  if (joined === "mon,tue,wed,thu,fri") return "Weekdays";
  if (joined === "sat,sun") return "Weekends";
  return normalized
    .map((key) => WEEKDAY_OPTION_BY_KEY.get(key)?.shortLabel ?? key)
    .join(", ");
}
