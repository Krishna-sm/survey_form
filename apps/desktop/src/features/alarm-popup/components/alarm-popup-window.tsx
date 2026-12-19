import {
  Button,
  Checkbox,
  SlideToComplete,
  Switch,
  Typography,
  cn,
} from "@survey-form/ui";
import { useAlarmPopup } from "../hooks/use-alarm-popup";
import type {
  AlarmDismissAction,
  AlarmPopupPayload,
} from "../types/alarm-popup";
import { EmptyPopupTodosState } from "./empty-popup-todos-state";

export interface AlarmPopupWindowProps {
  payload: AlarmPopupPayload;
  initialCheckedIds?: string[];
  onDismissed?: (
    action: AlarmDismissAction,
    checkedIds: string[],
    note?: string,
  ) => void;
}

/** Alarm alert popup: real alerts close only via Snooze/Complete; previews allow X close and early submit. */
export function AlarmPopupWindow({
  payload,
  onDismissed,
}: AlarmPopupWindowProps) {
  const {
    checkedIds,
    note,
    todayOff,
    isPreview,
    canSubmitToday,
    dismissedAction,
    toggleTodo,
    setNote,
    setTodayOff,
    snooze,
    complete,
  } = useAlarmPopup(payload, onDismissed);
  const isDismissing = dismissedAction !== null;
  const noteInputId = "alarm-note-input";
  const todayOffSwitchId = "alarm-today-off-switch";
  const todayStatus = payload.todayStatus;
  const isSubmittingToday = canSubmitToday && todayOff;

  const todayOffDescription = todayStatus?.isCompletedToday
    ? "Already submitted for today."
    : todayStatus?.isEnabled === false
      ? "Alarm is turned off."
      : !todayStatus?.isScheduledToday
        ? "Not scheduled for today."
        : todayOff
          ? "Sliding Complete submits early and skips today's alarm."
          : "Preview only. Turn on to submit before alarm time.";

  return (
    <main className="flex h-screen flex-col gap-5 bg-surface p-8 text-on-surface">
      <header className="flex items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <Typography
            as="h1"
            variant="display-sm"
            className="whitespace-nowrap font-medium tabular-nums tracking-tight"
          >
            {payload.timeLabel}
          </Typography>
          {isPreview ? (
            <span className="shrink-0 rounded-full bg-surface-high px-2.5 py-1 text-xs font-medium text-on-surface-variant">
              Preview
            </span>
          ) : null}
        </div>
        {!isPreview && payload.snoozeMinutes !== null ? (
          <Button.Root
            variant="tonal"
            size="sm"
            className="shrink-0"
            disabled={isDismissing}
            onClick={() => void snooze()}
          >
            <Button.Icon name="clock" />
            <Button.Label>Snooze {payload.snoozeMinutes} Min</Button.Label>
          </Button.Root>
        ) : null}
      </header>

      {isPreview && todayStatus ? (
        <section
          aria-label="Today off options"
          className="shrink-0 rounded-2xl border border-outline-variant bg-surface-container"
        >
          <label
            htmlFor={todayOffSwitchId}
            className={cn(
              "flex items-center justify-between gap-4 px-4 py-3",
              isDismissing || !canSubmitToday
                ? "cursor-default"
                : "cursor-pointer",
            )}
          >
            <div className="min-w-0 space-y-0.5">
              <Typography as="span" variant="label-lg" className="block">
                Today off
              </Typography>
              <Typography variant="body-sm" tone="muted">
                {todayOffDescription}
              </Typography>
            </div>
            <Switch.Root
              id={todayOffSwitchId}
              checked={todayStatus.isCompletedToday ? true : todayOff}
              disabled={isDismissing || !canSubmitToday}
              onCheckedChange={setTodayOff}
              aria-label="Today off"
            >
              <Switch.Thumb />
            </Switch.Root>
          </label>
        </section>
      ) : null}

      {payload.todos.length === 0 ? (
        <EmptyPopupTodosState isPreview={isPreview} />
      ) : (
        <section
          className="-mx-3 flex min-h-0 flex-1 flex-col items-start gap-3 overflow-y-auto px-3 py-3"
          aria-label="Alarm checklist"
        >
          {payload.todos.map((todo) => {
            const isChecked = checkedIds.includes(todo.id);
            return (
              <Checkbox.Field key={todo.id} className="w-full py-1.5">
                <Checkbox.Root
                  checked={isChecked}
                  onCheckedChange={(checked) => toggleTodo(todo.id, checked)}
                >
                  <Checkbox.Indicator />
                </Checkbox.Root>
                <Checkbox.Label
                  className={cn(
                    "transition-all duration-200 ease-emphasized",
                    isChecked && "line-through text-on-surface-variant",
                  )}
                >
                  {todo.label}
                </Checkbox.Label>
              </Checkbox.Field>
            );
          })}
        </section>
      )}

      <section className="flex shrink-0 flex-col gap-2">
        <Typography
          as="label"
          htmlFor={noteInputId}
          variant="label-lg"
          tone="muted"
        >
          Note
        </Typography>
        <textarea
          id={noteInputId}
          rows={3}
          value={note}
          disabled={isDismissing}
          placeholder="Add a note..."
          onChange={(event) => setNote(event.target.value)}
          className="w-full resize-none rounded-2xl border border-outline-variant bg-surface-container px-3.5 py-2.5 text-sm leading-5 text-on-surface placeholder:text-on-surface-variant/60 transition-colors focus:border-primary focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
        />
      </section>

      <footer className="w-full shrink-0 pt-2">
        <SlideToComplete
          label={isSubmittingToday ? "Complete Today" : "Complete"}
          disabled={isDismissing}
          onComplete={() => void complete()}
        />
      </footer>
    </main>
  );
}
