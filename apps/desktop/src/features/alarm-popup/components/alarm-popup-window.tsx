import {
  Button,
  Checkbox,
  SlideToComplete,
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
  onDismissed?: (action: AlarmDismissAction, checkedIds: string[]) => void;
}

/** Non-dismissible alarm alert popup: closes only via Snooze or >>> Complete. */
export function AlarmPopupWindow({
  payload,
  onDismissed,
}: AlarmPopupWindowProps) {
  const { checkedIds, dismissedAction, toggleTodo, snooze, complete } =
    useAlarmPopup(payload, onDismissed);
  const isDismissing = dismissedAction !== null;

  return (
    <main className="flex h-screen flex-col gap-6 bg-surface p-8 text-on-surface">
      <header className="flex items-center justify-between gap-4">
        <Typography
          as="h1"
          variant="display-sm"
          className="whitespace-nowrap font-medium tabular-nums tracking-tight"
        >
          {payload.timeLabel}
        </Typography>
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
      </header>

      {payload.todos.length === 0 ? (
        <EmptyPopupTodosState />
      ) : (
        <section
          className="-mx-3 flex flex-1 flex-col items-start gap-3 overflow-y-auto px-3 py-3"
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

      <footer className="w-full pt-2">
        <SlideToComplete
          label="Complete"
          disabled={isDismissing}
          onComplete={() => void complete()}
        />
      </footer>
    </main>
  );
}
