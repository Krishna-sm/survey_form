import {
  WEEKDAY_OPTIONS,
  type Weekday,
  normalizeWeekdays,
} from "@survey-form/lib/date";
import { Typography, cn } from "@survey-form/ui";

export interface ScheduleFieldProps {
  weekdays: Weekday[];
  onWeekdaysChange: (weekdays: Weekday[]) => void;
}

/** Weekday recurrence circular toggle pills (Mon-Sun) for alarm templates. */
export function ScheduleField({
  weekdays,
  onWeekdaysChange,
}: ScheduleFieldProps) {
  const toggleWeekday = (day: Weekday) => {
    const next = weekdays.includes(day)
      ? weekdays.filter((d) => d !== day)
      : [...weekdays, day];
    onWeekdaysChange(normalizeWeekdays(next));
  };

  return (
    <div className="space-y-2">
      <Typography variant="label-md" tone="muted">
        Repeat
      </Typography>
      <fieldset
        aria-label="Repeat"
        className="flex flex-wrap gap-2 border-0 p-0"
      >
        {WEEKDAY_OPTIONS.map((option) => {
          const active = weekdays.includes(option.key);
          return (
            <button
              key={option.key}
              type="button"
              aria-label={option.label}
              aria-pressed={active}
              onClick={() => toggleWeekday(option.key)}
              className={cn(
                "flex size-9 cursor-pointer items-center justify-center rounded-full text-xs font-medium transition-all duration-150 ease-emphasized",
                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
                active
                  ? "bg-primary text-on-primary shadow-level-1"
                  : "border border-outline-variant bg-surface-container text-on-surface-variant hover:border-primary/60 hover:bg-surface-high",
              )}
            >
              {option.letter}
            </button>
          );
        })}
      </fieldset>
    </div>
  );
}
