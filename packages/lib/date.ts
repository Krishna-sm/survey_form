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
