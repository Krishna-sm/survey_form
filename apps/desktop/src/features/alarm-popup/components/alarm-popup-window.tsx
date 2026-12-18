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
  const { checkedIds, toggleTodo, snooze, complete } = useAlarmPopup(
    payload,
    onDismissed,
  );

  return (
    <main className="flex h-screen flex-col justify-between bg-surface p-6 text-on-surface">
      <header className="grid grid-cols-3 items-center">
        <span />
        <Typography
          as="h1"
          variant="display-sm"
          className="text-center font-medium tabular-nums tracking-tight"
        >
          {payload.timeLabel}
        </Typography>
        <div className="flex justify-end">
          <Button.Root variant="tonal" size="sm" onClick={() => void snooze()}>
            <Button.Icon name="clock" />
            <Button.Label>Snooze {payload.snoozeMinutes} Min</Button.Label>
          </Button.Root>
        </div>
      </header>

      <section
        className="mx-auto flex w-full max-w-md flex-col gap-3 py-4"
        aria-label="Alarm checklist"
      >
        {payload.todos.map((todo) => {
          const isChecked = checkedIds.includes(todo.id);
          return (
            <Checkbox.Field
              key={todo.id}
              className="w-full rounded-2xl bg-surface-container px-4 py-3 transition-colors duration-150 hover:bg-surface-high"
            >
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

      <footer className="mx-auto w-full max-w-md pb-1">
        <SlideToComplete label="Complete" onComplete={() => void complete()} />
      </footer>
    </main>
  );
}
