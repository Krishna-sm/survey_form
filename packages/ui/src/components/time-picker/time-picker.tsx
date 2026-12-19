import { Popover as BasePopover } from "@base-ui/react/popover";
import {
  DATE_PATTERNS,
  type DatePattern,
  type ParsedTime,
  type TimePeriod,
  formatDateInput,
  formatTimeParts,
  getCurrentTime,
  parseTimeParts,
} from "@survey-form/lib/date";
import {
  Activity,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";
import { cn } from "../../utils/cn";
import { Button } from "../button/button";
import { Icon } from "../icon/icon";
import { Typography } from "../typography/typography";

export type TimePickerMode = "hour" | "minute";
export type { ParsedTime, TimePeriod };

interface TimePickerContextValue {
  value: string;
  valuePattern: DatePattern;
  displayPattern: DatePattern;
  parsed: ParsedTime | null;
  mode: TimePickerMode;
  setMode: (mode: TimePickerMode) => void;
  setHour12: (hour12: number, autoAdvance?: boolean) => void;
  setMinute: (minute: number) => void;
  setPeriod: (period: TimePeriod) => void;
  close: () => void;
}

const TimePickerContext = createContext<TimePickerContextValue | null>(null);

function useTimePickerContext(): TimePickerContextValue {
  const ctx = useContext(TimePickerContext);
  if (!ctx) {
    throw new Error("TimePicker parts must be used inside <TimePicker.Root>");
  }
  return ctx;
}

export interface TimePickerRootProps {
  value?: string;
  defaultValue?: string;
  valuePattern?: DatePattern;
  displayPattern?: DatePattern;
  onValueChange?: (value: string) => void;
  children: ReactNode;
}

function TimePickerRoot({
  value: controlledValue,
  defaultValue,
  valuePattern = DATE_PATTERNS.TIME_24H,
  displayPattern = DATE_PATTERNS.TIME_12H,
  onValueChange,
  children,
}: TimePickerRootProps) {
  const [uncontrolledValue, setUncontrolledValue] = useState(
    () => defaultValue ?? getCurrentTime(valuePattern),
  );
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<TimePickerMode>("hour");

  const value = controlledValue ?? uncontrolledValue;
  const parsed = useMemo(
    () => parseTimeParts(value, valuePattern),
    [value, valuePattern],
  );

  const commit = useCallback(
    (next: string) => {
      if (controlledValue === undefined) {
        setUncontrolledValue(next);
      }
      onValueChange?.(next);
    },
    [controlledValue, onValueChange],
  );

  const setHour12 = useCallback(
    (hour12: number, autoAdvance = false) => {
      const minute = parsed?.minute ?? 0;
      const period = parsed?.period ?? "AM";
      commit(formatTimeParts(hour12, minute, period, valuePattern));
      if (autoAdvance) setMode("minute");
    },
    [commit, parsed?.minute, parsed?.period, valuePattern],
  );

  const setMinute = useCallback(
    (minute: number) => {
      const hour12 = parsed?.hour12 ?? 12;
      const period = parsed?.period ?? "AM";
      commit(formatTimeParts(hour12, minute, period, valuePattern));
    },
    [commit, parsed?.hour12, parsed?.period, valuePattern],
  );

  const setPeriod = useCallback(
    (period: TimePeriod) => {
      const hour12 = parsed?.hour12 ?? 12;
      const minute = parsed?.minute ?? 0;
      commit(formatTimeParts(hour12, minute, period, valuePattern));
    },
    [commit, parsed?.hour12, parsed?.minute, valuePattern],
  );

  const close = useCallback(() => setOpen(false), []);

  const handleOpenChange = useCallback((nextOpen: boolean) => {
    setOpen(nextOpen);
    if (nextOpen) setMode("hour");
  }, []);

  const contextValue = useMemo<TimePickerContextValue>(
    () => ({
      value,
      valuePattern,
      displayPattern,
      parsed,
      mode,
      setMode,
      setHour12,
      setMinute,
      setPeriod,
      close,
    }),
    [
      close,
      displayPattern,
      mode,
      parsed,
      setHour12,
      setMinute,
      setPeriod,
      value,
      valuePattern,
    ],
  );

  return (
    <TimePickerContext.Provider value={contextValue}>
      <BasePopover.Root open={open} onOpenChange={handleOpenChange}>
        {children}
      </BasePopover.Root>
    </TimePickerContext.Provider>
  );
}

export interface TimePickerTriggerProps {
  id?: string;
  placeholder?: string;
  "aria-label"?: string;
  className?: string;
}

function TimePickerTrigger({
  id,
  placeholder = "Select time",
  "aria-label": ariaLabel = "Alarm Time",
  className,
}: TimePickerTriggerProps) {
  const { value, parsed, valuePattern, displayPattern } =
    useTimePickerContext();

  return (
    <BasePopover.Trigger
      id={id}
      type="button"
      aria-label={ariaLabel}
      className={cn(
        "flex w-full cursor-pointer items-center justify-between rounded-2xl border border-outline-variant bg-surface-container px-4 py-3 text-left text-lg font-medium tabular-nums text-on-surface",
        "transition-colors duration-150 ease-emphasized hover:border-primary hover:bg-surface-high",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
        className,
      )}
    >
      <span
        className={cn(
          !parsed && "text-base font-normal text-on-surface-variant/70",
        )}
      >
        {parsed
          ? formatDateInput(value, displayPattern, valuePattern)
          : placeholder}
      </span>
      <Icon name="clock" size="md" className="text-primary" />
    </BasePopover.Trigger>
  );
}

function TimePickerHeader({ className }: { className?: string }) {
  const { parsed, mode, setMode, setHour12, setMinute, setPeriod } =
    useTimePickerContext();

  const stepValue = (targetMode: TimePickerMode, delta: number) => {
    if (targetMode === "hour") {
      const baseHour = parsed?.hour12 ?? 12;
      setHour12(((baseHour - 1 + delta + 12) % 12) + 1);
      return;
    }
    const baseMin = parsed?.minute ?? 0;
    setMinute((baseMin + delta + 60) % 60);
  };

  const handleSegmentKey =
    (targetMode: TimePickerMode) => (e: KeyboardEvent<HTMLButtonElement>) => {
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setMode(targetMode);
        stepValue(targetMode, 1);
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setMode(targetMode);
        stepValue(targetMode, -1);
      }
    };

  return (
    <div className={cn("flex items-center justify-between gap-3", className)}>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          aria-label="Select hour"
          aria-pressed={mode === "hour"}
          onClick={() => setMode("hour")}
          onKeyDown={handleSegmentKey("hour")}
          className={cn(
            "flex h-16 w-[74px] cursor-pointer items-center justify-center rounded-2xl text-4xl font-medium tabular-nums transition-colors duration-150 ease-emphasized",
            "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
            mode === "hour"
              ? "bg-primary-container text-on-primary-container"
              : "bg-surface-high text-on-surface hover:bg-surface-container",
          )}
        >
          {parsed ? String(parsed.hour12).padStart(2, "0") : "--"}
        </button>

        <Typography
          as="span"
          variant="headline-lg"
          className="px-0.5 select-none"
        >
          :
        </Typography>

        <button
          type="button"
          aria-label="Select minute"
          aria-pressed={mode === "minute"}
          onClick={() => setMode("minute")}
          onKeyDown={handleSegmentKey("minute")}
          className={cn(
            "flex h-16 w-[74px] cursor-pointer items-center justify-center rounded-2xl text-4xl font-medium tabular-nums transition-colors duration-150 ease-emphasized",
            "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
            mode === "minute"
              ? "bg-primary-container text-on-primary-container"
              : "bg-surface-high text-on-surface hover:bg-surface-container",
          )}
        >
          {parsed ? String(parsed.minute).padStart(2, "0") : "--"}
        </button>
      </div>

      <fieldset
        aria-label="Period"
        className="m-0 flex h-16 flex-col overflow-hidden rounded-2xl border border-outline-variant bg-surface-container p-0"
      >
        {(["AM", "PM"] as const).map((period) => {
          const active = parsed?.period === period;
          return (
            <button
              key={period}
              type="button"
              aria-pressed={active}
              onClick={() => setPeriod(period)}
              className={cn(
                "flex-1 cursor-pointer px-3 text-xs font-semibold tracking-wide transition-colors duration-150 ease-emphasized",
                "first:border-b first:border-outline-variant",
                active
                  ? "bg-primary-container text-on-primary-container"
                  : "text-on-surface-variant hover:bg-surface-high",
              )}
            >
              {period}
            </button>
          );
        })}
      </fieldset>
    </div>
  );
}

const HOUR_STEPS = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] as const;
const MINUTE_STEPS = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55] as const;
const DIAL_RADIUS_PX = 90;
const DIAL_CENTER_PX = 120;

function TimePickerDial({ className }: { className?: string }) {
  const { parsed, mode, setHour12, setMinute } = useTimePickerContext();
  const dialRef = useRef<HTMLFieldSetElement>(null);
  const draggingRef = useRef(false);
  const didDragRef = useRef(false);
  const startPointRef = useRef({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);

  const activeValue = parsed
    ? mode === "hour"
      ? parsed.hour12
      : parsed.minute
    : null;
  const angleDeg = parsed
    ? mode === "hour"
      ? (parsed.hour12 % 12) * 30
      : parsed.minute * 6
    : 0;
  const steps = mode === "hour" ? HOUR_STEPS : MINUTE_STEPS;

  const updateFromPoint = (
    clientX: number,
    clientY: number,
    isRelease: boolean,
  ) => {
    const el = dialRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const rad = Math.atan2(clientY - cy, clientX - cx);
    const degFromTop = ((rad * 180) / Math.PI + 90 + 360) % 360;

    if (mode === "hour") {
      const idx = Math.round(degFromTop / 30) % 12;
      const nextHour = idx === 0 ? 12 : idx;
      setHour12(nextHour, isRelease);
      return;
    }

    const nextMinute = Math.round(degFromTop / 6) % 60;
    setMinute(nextMinute);
  };

  const handlePointerDown = (event: PointerEvent<HTMLFieldSetElement>) => {
    draggingRef.current = true;
    didDragRef.current = false;
    startPointRef.current = { x: event.clientX, y: event.clientY };
    setDragging(true);
    event.currentTarget.setPointerCapture?.(event.pointerId);

    if (!(event.target as HTMLElement).closest("button")) {
      updateFromPoint(event.clientX, event.clientY, false);
    }
  };

  const handlePointerMove = (event: PointerEvent<HTMLFieldSetElement>) => {
    if (!draggingRef.current) return;
    const dx = event.clientX - startPointRef.current.x;
    const dy = event.clientY - startPointRef.current.y;
    if (Math.hypot(dx, dy) > 4) {
      didDragRef.current = true;
    }
    if (didDragRef.current) {
      updateFromPoint(event.clientX, event.clientY, false);
    }
  };

  const handlePointerUp = (event: PointerEvent<HTMLFieldSetElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    setDragging(false);

    const startedOnButton = Boolean(
      (event.target as HTMLElement).closest("button"),
    );
    if (didDragRef.current || !startedOnButton) {
      updateFromPoint(event.clientX, event.clientY, true);
    }
    setTimeout(() => {
      didDragRef.current = false;
    }, 0);
  };

  return (
    <fieldset
      ref={dialRef}
      aria-label={mode === "hour" ? "Hour clock dial" : "Minute clock dial"}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className={cn(
        "relative m-0 mx-auto size-60 touch-none cursor-grab rounded-full border-0 bg-surface-container-high p-0 select-none active:cursor-grabbing",
        className,
      )}
    >
      {/* Center pivot dot */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary"
      />

      {/* Rotating clock hand + active circle (visible once a time is selected or dragging) */}
      <Activity mode={parsed || dragging ? "visible" : "hidden"}>
        <div
          aria-hidden="true"
          style={{ transform: `rotate(${angleDeg}deg)` }}
          className={cn(
            "pointer-events-none absolute bottom-1/2 left-1/2 h-[90px] w-0.5 -translate-x-1/2 origin-bottom bg-primary",
            !dragging && "transition-transform duration-200 ease-emphasized",
          )}
        >
          <div className="absolute -top-[18px] left-1/2 size-9 -translate-x-1/2 rounded-full bg-primary" />
        </div>
      </Activity>

      {/* Dial face labels */}
      {steps.map((step, index) => {
        const angleRad = ((index * 30 - 90) * Math.PI) / 180;
        const x = DIAL_CENTER_PX + DIAL_RADIUS_PX * Math.cos(angleRad);
        const y = DIAL_CENTER_PX + DIAL_RADIUS_PX * Math.sin(angleRad);
        const isSelected = activeValue === step;
        const displayLabel =
          mode === "minute" ? String(step).padStart(2, "0") : String(step);

        return (
          <button
            key={step}
            type="button"
            aria-label={
              mode === "hour" ? `Hour ${step}` : `Minute ${displayLabel}`
            }
            aria-pressed={isSelected}
            onClick={() => {
              if (didDragRef.current) {
                didDragRef.current = false;
                return;
              }
              if (mode === "hour") {
                setHour12(step, true);
              } else {
                setMinute(step);
              }
            }}
            style={{ left: `${x}px`, top: `${y}px` }}
            className={cn(
              "absolute z-10 flex size-9 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-sm font-medium tabular-nums",
              "transition-colors duration-150 ease-emphasized",
              "focus-visible:outline-2 focus-visible:outline-primary",
              isSelected
                ? "text-on-primary"
                : "text-on-surface hover:bg-primary/10",
            )}
          >
            {displayLabel}
          </button>
        );
      })}
    </fieldset>
  );
}

function TimePickerPopover({
  className,
  side = "bottom",
  sideOffset = 8,
}: {
  className?: string;
  side?: "top" | "bottom" | "left" | "right";
  sideOffset?: number;
}) {
  const { close } = useTimePickerContext();

  return (
    <BasePopover.Portal>
      <BasePopover.Positioner
        side={side}
        sideOffset={sideOffset}
        className="z-60"
      >
        <BasePopover.Popup
          className={cn(
            "w-[300px] space-y-5 rounded-3xl border border-outline-variant bg-surface p-5 text-on-surface shadow-level-3",
            "origin-[var(--transform-origin)] transition-all duration-150 ease-emphasized",
            "data-[starting-style]:scale-95 data-[starting-style]:opacity-0",
            "data-[ending-style]:scale-95 data-[ending-style]:opacity-0",
            className,
          )}
        >
          <Typography variant="label-md" tone="muted">
            Select time
          </Typography>
          <TimePickerHeader />
          <TimePickerDial />
          <div className="flex justify-end">
            <Button.Root
              type="button"
              variant="filled"
              size="sm"
              onClick={close}
            >
              <Button.Label>OK</Button.Label>
            </Button.Root>
          </div>
        </BasePopover.Popup>
      </BasePopover.Positioner>
    </BasePopover.Portal>
  );
}

export const TimePicker = {
  Root: TimePickerRoot,
  Trigger: TimePickerTrigger,
  Popover: TimePickerPopover,
  Header: TimePickerHeader,
  Dial: TimePickerDial,
};
