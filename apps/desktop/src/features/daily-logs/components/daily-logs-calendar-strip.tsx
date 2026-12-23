import {
  DATE_PATTERNS,
  formatDateInput,
  getMonthAnchorIso,
  getMonthDays,
  shiftMonthIso,
} from "@survey-form/lib/date";
import { Button, IconButton, Typography, cn } from "@survey-form/ui";
import { Activity, useEffect, useMemo, useRef, useState } from "react";

export interface DailyLogsCalendarStripProps {
  selectedDate: string;
  onSelectDate: (dateIso: string) => void;
  markedDates?: ReadonlySet<string>;
  className?: string;
}

/** Horizontal scrollable Material 3 calendar strip built strictly with @survey-form/ui primitives. */
export function DailyLogsCalendarStrip({
  selectedDate,
  onSelectDate,
  markedDates,
  className,
}: DailyLogsCalendarStripProps) {
  const [monthAnchorIso, setMonthAnchorIso] = useState(() =>
    getMonthAnchorIso(selectedDate),
  );
  const stripRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setMonthAnchorIso(getMonthAnchorIso(selectedDate));
  }, [selectedDate]);

  useEffect(() => {
    const strip = stripRef.current;
    const active = strip?.querySelector<HTMLButtonElement>(
      '[aria-pressed="true"]',
    );
    if (!strip || !active) return;

    const targetLeft =
      active.offsetLeft - strip.clientWidth / 2 + active.offsetWidth / 2;
    strip.scrollTo?.({
      left: Math.max(0, targetLeft),
      behavior: "smooth",
    });
  }, [selectedDate, monthAnchorIso]);

  const days = useMemo(() => getMonthDays(monthAnchorIso), [monthAnchorIso]);
  const monthLabel = formatDateInput(
    monthAnchorIso,
    DATE_PATTERNS.DISPLAY_MONTH_YEAR,
    DATE_PATTERNS.DATE_ISO,
  );

  return (
    <div
      className={cn(
        "flex w-full min-w-0 shrink-0 flex-col gap-3 border-b border-outline-variant/60 pb-4",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <Typography variant="label-lg" className="font-medium">
          {monthLabel}
        </Typography>
        <div className="flex items-center gap-1">
          <IconButton
            type="button"
            icon="chevron-left"
            iconSize="sm"
            size="sm"
            aria-label="Previous month"
            onClick={() => setMonthAnchorIso((prev) => shiftMonthIso(prev, -1))}
          />
          <IconButton
            type="button"
            icon="chevron-right"
            iconSize="sm"
            size="sm"
            aria-label="Next month"
            onClick={() => setMonthAnchorIso((prev) => shiftMonthIso(prev, 1))}
          />
        </div>
      </div>

      <fieldset
        aria-label="Calendar days"
        className="m-0 w-full min-w-0 border-0 p-0"
      >
        <div
          ref={stripRef}
          className="flex w-full min-w-0 items-center gap-1.5 overflow-x-auto px-0.5 py-1 scrollbar-none"
        >
          {days.map((day) => {
            const isSelected = selectedDate === day.iso;
            const hasLog = markedDates?.has(day.iso) ?? false;
            const dayAriaLabel = formatDateInput(
              day.iso,
              DATE_PATTERNS.DISPLAY_DATE,
              DATE_PATTERNS.DATE_ISO,
            );
            const buttonVariant = isSelected
              ? "filled"
              : day.isToday
                ? "outlined"
                : "text";

            return (
              <Button.Root
                key={day.iso}
                type="button"
                variant={buttonVariant}
                size="sm"
                aria-label={dayAriaLabel}
                aria-pressed={isSelected}
                onClick={() => onSelectDate(day.iso)}
                className={cn(
                  "h-14 w-11 shrink-0 flex-col gap-1 rounded-sm px-0 py-0 tabular-nums",
                  isSelected && "shadow-level-1",
                  !isSelected && day.isToday && "border-primary text-primary",
                  !isSelected && !day.isToday && "text-on-surface",
                )}
              >
                <Typography
                  variant="label-md"
                  tone={
                    isSelected ? "default" : day.isToday ? "primary" : "muted"
                  }
                  className={cn(
                    "leading-none",
                    isSelected && "text-on-primary/85",
                  )}
                >
                  {day.weekdayLetter}
                </Typography>
                <Typography
                  variant="label-md"
                  tone={
                    isSelected ? "default" : day.isToday ? "primary" : "default"
                  }
                  className={cn(
                    "font-medium leading-none",
                    isSelected && "text-on-primary",
                  )}
                >
                  {day.dayNumber}
                </Typography>
                <Activity mode={hasLog ? "visible" : "hidden"}>
                  <div
                    aria-hidden="true"
                    className={cn(
                      "absolute bottom-1.5 size-1 rounded-full",
                      isSelected ? "bg-on-primary" : "bg-primary",
                    )}
                  />
                </Activity>
              </Button.Root>
            );
          })}
        </div>
      </fieldset>
    </div>
  );
}
