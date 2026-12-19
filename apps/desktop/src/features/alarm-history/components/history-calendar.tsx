import {
  DATE_PATTERNS,
  WEEKDAY_OPTIONS,
  formatDateInput,
  getCalendarMonthDays,
  getMonthAnchorIso,
  shiftMonthIso,
} from "@survey-form/lib/date";
import { Button, Card, IconButton, Typography, cn } from "@survey-form/ui";
import { Activity, useEffect, useMemo, useRef, useState } from "react";

export interface HistoryCalendarProps {
  selectedDate: string | null;
  markedDates: ReadonlySet<string>;
  onSelectDate: (dateIso: string | null) => void;
  className?: string;
}

/** Interactive Material 3 calendar for filtering read-only alarm history by date. */
export function HistoryCalendar({
  selectedDate,
  markedDates,
  onSelectDate,
  className,
}: HistoryCalendarProps) {
  const latestMarkedDate = useMemo(
    () => Array.from(markedDates).sort().pop() ?? null,
    [markedDates],
  );
  const initialAnchorDate = selectedDate ?? latestMarkedDate;

  const [monthAnchorIso, setMonthAnchorIso] = useState(() =>
    getMonthAnchorIso(initialAnchorDate),
  );
  const userNavigatedRef = useRef(false);

  useEffect(() => {
    if (selectedDate) {
      setMonthAnchorIso(getMonthAnchorIso(selectedDate));
      return;
    }
    if (!userNavigatedRef.current && latestMarkedDate) {
      setMonthAnchorIso(getMonthAnchorIso(latestMarkedDate));
    }
  }, [latestMarkedDate, selectedDate]);

  const days = useMemo(
    () => getCalendarMonthDays(monthAnchorIso),
    [monthAnchorIso],
  );
  const monthLabel = formatDateInput(
    monthAnchorIso,
    DATE_PATTERNS.DISPLAY_MONTH_YEAR,
    DATE_PATTERNS.DATE_ISO,
  );

  const shiftMonth = (delta: number) => {
    userNavigatedRef.current = true;
    setMonthAnchorIso((prev) => shiftMonthIso(prev, delta));
  };

  return (
    <Card.Root
      variant="outlined"
      className={cn("w-full shrink-0 p-5 lg:w-80", className)}
    >
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <Typography variant="title-md" className="font-medium">
            {monthLabel}
          </Typography>
          <div className="flex items-center gap-1">
            <IconButton
              type="button"
              icon="chevron-left"
              iconSize="sm"
              size="sm"
              aria-label="Previous month"
              onClick={() => shiftMonth(-1)}
            />
            <IconButton
              type="button"
              icon="chevron-right"
              iconSize="sm"
              size="sm"
              aria-label="Next month"
              onClick={() => shiftMonth(1)}
            />
          </div>
        </div>

        <div className="grid grid-cols-7 text-center">
          {WEEKDAY_OPTIONS.map((weekday) => (
            <Typography
              key={weekday.key}
              as="span"
              variant="label-md"
              tone="muted"
              className="py-1 text-xs"
            >
              {weekday.letter}
            </Typography>
          ))}
        </div>

        <fieldset
          aria-label="Calendar days"
          className="grid grid-cols-7 gap-1 border-0 p-0"
        >
          {days.map((day) => {
            const isSelected = selectedDate === day.iso;
            const hasEntries = markedDates.has(day.iso);
            const dayAriaLabel = formatDateInput(
              day.iso,
              DATE_PATTERNS.DISPLAY_DATE,
              DATE_PATTERNS.DATE_ISO,
            );
            return (
              <button
                key={day.iso}
                type="button"
                aria-label={dayAriaLabel}
                aria-pressed={isSelected}
                onClick={() => onSelectDate(isSelected ? null : day.iso)}
                className={cn(
                  "relative flex size-9 cursor-pointer flex-col items-center justify-center rounded-full text-xs tabular-nums transition-colors duration-150 ease-emphasized",
                  "focus-visible:outline-2 focus-visible:outline-primary",
                  isSelected
                    ? "bg-primary font-medium text-on-primary shadow-level-1"
                    : day.isToday
                      ? "border border-primary font-medium text-primary hover:bg-primary/10"
                      : day.inCurrentMonth
                        ? "text-on-surface hover:bg-primary/10"
                        : "text-on-surface-variant/45 hover:bg-surface-high",
                )}
              >
                <span>{day.dayNumber}</span>
                <Activity mode={hasEntries ? "visible" : "hidden"}>
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute bottom-1 size-1 rounded-full",
                      isSelected ? "bg-on-primary" : "bg-primary",
                    )}
                  />
                </Activity>
              </button>
            );
          })}
        </fieldset>

        <Activity mode={selectedDate ? "visible" : "hidden"}>
          <div className="flex items-center justify-between border-t border-outline-variant pt-3">
            <Typography variant="body-sm" tone="muted">
              {selectedDate
                ? formatDateInput(
                    selectedDate,
                    DATE_PATTERNS.DISPLAY_DATE,
                    DATE_PATTERNS.DATE_ISO,
                  )
                : ""}
            </Typography>
            <Button.Root
              type="button"
              variant="text"
              size="sm"
              onClick={() => onSelectDate(null)}
            >
              <Button.Label>All dates</Button.Label>
            </Button.Root>
          </div>
        </Activity>
      </div>
    </Card.Root>
  );
}
