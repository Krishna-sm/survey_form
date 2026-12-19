import { Dialog } from "@base-ui/react/dialog";
import { type Weekday, getCurrentTime } from "@survey-form/lib/date";
import { Button, Icon, Radio, TimePicker, Typography } from "@survey-form/ui";
import { type FormEvent, useEffect, useState } from "react";
import { createId } from "../../../utils/id";
import type { SnoozeOption } from "../../alarm-settings/types/alarm-settings";
import {
  type AlarmTemplateDraft,
  type AlarmTemplateItem,
  type AlarmTodo,
  DEFAULT_REPEAT_DAYS,
} from "../types/alarm-template";
import { ScheduleField } from "./schedule-field";

export interface AlarmEditorDialogProps {
  open: boolean;
  initialTemplate: AlarmTemplateItem | null;
  defaultSnoozeMinutes?: SnoozeOption | null;
  defaultNotes?: AlarmTodo[];
  onClose: () => void;
  onSave: (draft: AlarmTemplateDraft) => void;
  onDelete?: (id: string) => void;
}

const SNOOZE_OPTIONS = [5, 10, 15] as const;
const EMPTY_NOTES: AlarmTodo[] = [];

export function AlarmEditorDialog({
  open,
  initialTemplate,
  defaultSnoozeMinutes = null,
  defaultNotes = EMPTY_NOTES,
  onClose,
  onSave,
  onDelete,
}: AlarmEditorDialogProps) {
  const [alarmTime, setAlarmTime] = useState(() => getCurrentTime());
  const [snoozeMinutes, setSnoozeMinutes] = useState<number | null>(null);
  const [weekdays, setWeekdays] = useState<Weekday[]>(() => [
    ...DEFAULT_REPEAT_DAYS,
  ]);
  const [todos, setTodos] = useState<AlarmTodo[]>([]);
  const [newTodoLabel, setNewTodoLabel] = useState("");

  useEffect(() => {
    if (!open) return;
    setAlarmTime(initialTemplate?.alarmTime ?? getCurrentTime());
    setSnoozeMinutes(
      initialTemplate ? initialTemplate.snoozeMinutes : defaultSnoozeMinutes,
    );
    setWeekdays(initialTemplate?.weekdays ?? [...DEFAULT_REPEAT_DAYS]);
    setTodos(
      initialTemplate
        ? initialTemplate.todos
        : defaultNotes.map((item) => ({ id: createId(), label: item.label })),
    );
    setNewTodoLabel("");
  }, [defaultNotes, defaultSnoozeMinutes, initialTemplate, open]);

  const addTodo = () => {
    const trimmed = newTodoLabel.trim();
    if (!trimmed) return;
    setTodos((prev) => [...prev, { id: createId(), label: trimmed }]);
    setNewTodoLabel("");
  };

  const removeTodo = (id: string) => {
    setTodos((prev) => prev.filter((item) => item.id !== id));
  };

  const canSave = Boolean(alarmTime);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!canSave) return;
    onSave({
      id: initialTemplate?.id,
      alarmTime,
      snoozeMinutes,
      weekdays,
      todos,
    });
  };

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(nextOpen) => !nextOpen && onClose()}
    >
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-40 bg-black/45 backdrop-blur-[2px] transition-opacity duration-200 data-[starting-style]:opacity-0 data-[ending-style]:opacity-0" />
        <Dialog.Popup className="fixed top-1/2 left-1/2 z-50 flex max-h-[88vh] w-[min(92vw,560px)] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-3xl border border-outline-variant bg-surface p-6 text-on-surface shadow-level-3 transition-all duration-200 ease-emphasized sm:p-8 data-[starting-style]:scale-95 data-[starting-style]:opacity-0 data-[ending-style]:scale-95 data-[ending-style]:opacity-0">
          <form
            onSubmit={handleSubmit}
            className="flex min-h-0 flex-1 flex-col gap-5"
          >
            <div className="flex items-center justify-between">
              <Dialog.Title className="text-lg font-medium">
                {initialTemplate ? "Edit Alarm" : "Add Alarm"}
              </Dialog.Title>
              <Button.Root
                type="button"
                variant="text"
                size="sm"
                onClick={onClose}
                aria-label="Close"
              >
                <Button.Icon name="x" size="sm" />
              </Button.Root>
            </div>

            <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto pr-1">
              <div className="space-y-1.5">
                <Typography variant="label-md" tone="muted">
                  Alarm Time
                </Typography>
                <TimePicker.Root value={alarmTime} onValueChange={setAlarmTime}>
                  <TimePicker.Trigger />
                  <TimePicker.Popover />
                </TimePicker.Root>
              </div>

              <ScheduleField
                weekdays={weekdays}
                onWeekdaysChange={setWeekdays}
              />

              <div className="space-y-2">
                <Typography variant="label-md" tone="muted">
                  Snooze Duration
                </Typography>
                <Radio.Group
                  value={
                    snoozeMinutes === null ? "none" : String(snoozeMinutes)
                  }
                  onValueChange={(val) =>
                    setSnoozeMinutes(val === "none" ? null : Number(val))
                  }
                  className="flex-row flex-wrap gap-4"
                  aria-label="Snooze Duration"
                >
                  <Radio.Field>
                    <Radio.Item value="none">
                      <Radio.Indicator />
                    </Radio.Item>
                    <Radio.Label>None</Radio.Label>
                  </Radio.Field>
                  {SNOOZE_OPTIONS.map((mins) => (
                    <Radio.Field key={mins}>
                      <Radio.Item value={String(mins)}>
                        <Radio.Indicator />
                      </Radio.Item>
                      <Radio.Label>{mins} min</Radio.Label>
                    </Radio.Field>
                  ))}
                </Radio.Group>
              </div>

              <div className="flex min-h-0 flex-1 flex-col gap-2">
                <Typography variant="label-md" tone="muted">
                  Checklist
                </Typography>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newTodoLabel}
                    onChange={(e) => setNewTodoLabel(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addTodo();
                      }
                    }}
                    placeholder="Add item"
                    aria-label="Checklist item"
                    className="min-w-0 flex-1 rounded-2xl border border-outline-variant bg-surface-container px-3.5 py-2.5 text-sm text-on-surface placeholder:text-on-surface-variant/60 focus:border-primary focus:outline-none"
                  />
                  <Button.Root
                    type="button"
                    variant="tonal"
                    size="md"
                    onClick={addTodo}
                  >
                    <Button.Icon name="plus" />
                    <Button.Label>Add</Button.Label>
                  </Button.Root>
                </div>

                <ul className="space-y-2 pt-1">
                  {todos.map((todo) => (
                    <li
                      key={todo.id}
                      className="flex items-center justify-between rounded-xl bg-surface-container px-3 py-1.5"
                    >
                      <Typography variant="body-md">{todo.label}</Typography>
                      <button
                        type="button"
                        onClick={() => removeTodo(todo.id)}
                        aria-label={`Remove ${todo.label}`}
                        className="cursor-pointer rounded-full p-1 text-on-surface-variant transition-colors hover:bg-surface-high hover:text-error"
                      >
                        <Icon name="trash" size="xs" />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              {initialTemplate && onDelete ? (
                <Button.Root
                  type="button"
                  variant="destructive-ghost"
                  size="sm"
                  onClick={() => onDelete(initialTemplate.id)}
                >
                  <Button.Icon name="trash" />
                  <Button.Label>Delete</Button.Label>
                </Button.Root>
              ) : (
                <span />
              )}
              <div className="flex gap-2">
                <Button.Root
                  type="button"
                  variant="text"
                  size="sm"
                  onClick={onClose}
                >
                  <Button.Label>Cancel</Button.Label>
                </Button.Root>
                <Button.Root
                  type="submit"
                  variant="filled"
                  size="sm"
                  disabled={!canSave}
                >
                  <Button.Label>Save</Button.Label>
                </Button.Root>
              </div>
            </div>
          </form>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
