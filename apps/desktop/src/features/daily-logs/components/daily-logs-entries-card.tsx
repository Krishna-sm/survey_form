import {
  Badge,
  Button,
  Card,
  Checkbox,
  EmptyState,
  IconButton,
  Input,
  cn,
} from "@survey-form/ui";
import { type FormEvent, useState } from "react";
import type { DailyLogItem } from "../types/daily-logs";

export interface DailyLogsEntriesCardProps {
  items: readonly DailyLogItem[];
  onAdd: (label: string) => void;
  onToggle: (id: string) => void;
  onRemove: (id: string) => void;
  disabled?: boolean;
}

/** Label-free daily log entries card with inline compact empty state and instant toggling. */
export function DailyLogsEntriesCard({
  items,
  onAdd,
  onToggle,
  onRemove,
  disabled = false,
}: DailyLogsEntriesCardProps) {
  const [draft, setDraft] = useState("");
  const completedCount = items.filter((item) => item.isDone).length;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed) return;
    onAdd(trimmed);
    setDraft("");
  };

  return (
    <Card.Root variant="outlined" className="flex flex-col p-5">
      <div className="flex flex-1 flex-col gap-4">
        <form onSubmit={handleSubmit} className="flex gap-2">
          <Input
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Add a log entry"
            aria-label="Log entry"
            disabled={disabled}
            className="flex-1"
          />
          <Button.Root
            type="submit"
            variant="tonal"
            size="md"
            disabled={disabled}
          >
            <Button.Icon name="plus" />
            <Button.Label>Add</Button.Label>
          </Button.Root>
        </form>

        {items.length === 0 ? (
          <EmptyState
            compact
            ariaLabel="Empty logs"
            className="py-6"
            illustration={
              <svg
                role="img"
                viewBox="0 0 120 120"
                fill="none"
                className="size-20"
              >
                <title>No logs illustration</title>
                <rect
                  x="24"
                  y="20"
                  width="72"
                  height="80"
                  rx="14"
                  fill="var(--md-sys-color-surface-container-high)"
                  stroke="var(--md-sys-color-primary)"
                  strokeWidth="3.5"
                />
                <path
                  d="M40 44h40M40 60h40M40 76h24"
                  stroke="var(--md-sys-color-outline)"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
              </svg>
            }
            title="No logs yet"
            description="Add a log entry above to start tracking this day."
          />
        ) : (
          <div className="flex flex-1 flex-col justify-between gap-3">
            <ul aria-label="Daily logs" className="space-y-2">
              {items.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between gap-3 rounded-xl bg-surface-container px-3.5 py-2.5"
                >
                  <Checkbox.Field className="min-w-0 flex-1">
                    <Checkbox.Root
                      checked={item.isDone}
                      disabled={disabled}
                      onCheckedChange={() => onToggle(item.id)}
                    >
                      <Checkbox.Indicator />
                    </Checkbox.Root>
                    <Checkbox.Label
                      className={cn(
                        "truncate",
                        item.isDone && "line-through opacity-60",
                      )}
                    >
                      {item.label}
                    </Checkbox.Label>
                  </Checkbox.Field>

                  <IconButton
                    type="button"
                    icon="trash"
                    variant="destructive-ghost"
                    size="sm"
                    disabled={disabled}
                    onClick={() => onRemove(item.id)}
                    aria-label={`Remove ${item.label}`}
                  />
                </li>
              ))}
            </ul>

            <div className="flex justify-end">
              <Badge variant="primary" className="tabular-nums">
                {completedCount} / {items.length} completed
              </Badge>
            </div>
          </div>
        )}
      </div>
    </Card.Root>
  );
}
