import { describe, expect, it } from "vitest";
import {
  DATE_PATTERNS,
  extractDateIso,
  formatAlarmSchedule,
  formatDate,
  formatDateInput,
  formatIsoTimestamp,
  formatTimeParts,
  getCalendarMonthDays,
  getCurrentTime,
  getMonthAnchorIso,
  normalizeWeekdays,
  parseDate,
  parseTimeParts,
  shiftMonthIso,
} from "./date";

describe("packages/lib/date", () => {
  it("parses and formats arbitrary date-fns patterns", () => {
    const parsed = parseDate("2026-12-18", DATE_PATTERNS.DATE_ISO);
    expect(parsed).not.toBeNull();
    if (!parsed) return;

    expect(formatDate(parsed, DATE_PATTERNS.DISPLAY_DATE)).toBe("Dec 18, 2026");
    expect(formatDate(parsed, "dd/MM/yyyy")).toBe("18/12/2026");
    expect(parseDate("", DATE_PATTERNS.DATE_ISO)).toBeNull();
    expect(parseDate("invalid-date", DATE_PATTERNS.DATE_ISO)).toBeNull();
  });

  it("converts between time patterns cleanly", () => {
    expect(
      formatDateInput("10:45", DATE_PATTERNS.TIME_12H, DATE_PATTERNS.TIME_24H),
    ).toBe("10:45 AM");
    expect(
      formatDateInput("00:05", DATE_PATTERNS.TIME_12H, DATE_PATTERNS.TIME_24H),
    ).toBe("12:05 AM");
    expect(
      formatDateInput("14:30", DATE_PATTERNS.TIME_12H, DATE_PATTERNS.TIME_24H),
    ).toBe("02:30 PM");
    expect(
      formatDateInput(
        "02:30 PM",
        DATE_PATTERNS.TIME_24H,
        DATE_PATTERNS.TIME_12H,
      ),
    ).toBe("14:30");
  });

  it("parses and formats 12-hour time parts and returns null on empty input", () => {
    expect(parseTimeParts("")).toBeNull();
    expect(parseTimeParts("10:45")).toEqual({
      hour12: 10,
      minute: 45,
      period: "AM",
    });
    expect(parseTimeParts("00:05")).toEqual({
      hour12: 12,
      minute: 5,
      period: "AM",
    });
    expect(parseTimeParts("12:00")).toEqual({
      hour12: 12,
      minute: 0,
      period: "PM",
    });
    expect(parseTimeParts("15:20")).toEqual({
      hour12: 3,
      minute: 20,
      period: "PM",
    });

    expect(formatTimeParts(12, 0, "AM")).toBe("00:00");
    expect(formatTimeParts(12, 0, "PM")).toBe("12:00");
    expect(formatTimeParts(3, 5, "PM")).toBe("15:05");
    expect(formatTimeParts(3, 5, "PM", DATE_PATTERNS.TIME_12H)).toBe(
      "03:05 PM",
    );
    expect(getCurrentTime(DATE_PATTERNS.TIME_24H)).toMatch(/^\d{2}:\d{2}$/);
    expect(getCurrentTime(DATE_PATTERNS.TIME_12H)).toMatch(
      /^\d{2}:\d{2} (AM|PM)$/,
    );
  });

  it("normalizes and formats weekday recurrence schedules", () => {
    expect(normalizeWeekdays(["fri", "mon", "invalid", "mon"])).toEqual([
      "mon",
      "fri",
    ]);
    expect(formatAlarmSchedule([])).toBeNull();
    expect(formatAlarmSchedule(["mon", "tue", "wed", "thu", "fri"])).toBe(
      "Weekdays",
    );
    expect(formatAlarmSchedule(["sat", "sun"])).toBe("Weekends");
    expect(
      formatAlarmSchedule(["sun", "mon", "tue", "wed", "thu", "fri", "sat"]),
    ).toBe("Every day");
    expect(formatAlarmSchedule(["mon", "wed"])).toBe("Mon, Wed");
  });

  it("builds calendar grids and formats ISO date/time timestamps", () => {
    expect(getMonthAnchorIso("2026-12-18")).toBe("2026-12-01");
    expect(shiftMonthIso("2026-12-01", 1)).toBe("2027-01-01");
    expect(shiftMonthIso("2026-01-01", -1)).toBe("2025-12-01");

    const grid = getCalendarMonthDays("2026-12-01");
    expect(grid.length % 7).toBe(0);
    expect(grid.some((d) => d.iso === "2026-12-18" && d.inCurrentMonth)).toBe(
      true,
    );

    expect(extractDateIso("2026-12-18T10:45")).toBe("2026-12-18");
    expect(formatIsoTimestamp("2026-12-18T10:45", DATE_PATTERNS.TIME_12H)).toBe(
      "10:45 AM",
    );
    expect(
      formatIsoTimestamp("2026-12-18", DATE_PATTERNS.DISPLAY_WEEKDAY_DATE),
    ).toBe("Friday, Dec 18, 2026");
  });
});
