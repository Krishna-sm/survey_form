import { Button, IconButton, Input, Typography, cn } from "@survey-form/ui";
import { type FormEvent, useState } from "react";

export interface ChecklistListItem {
  id: string;
  label: string;
}

export interface ChecklistInputListProps {
  items: readonly ChecklistListItem[];
  onAdd: (label: string) => void;
  onRemove: (id: string) => void;
  placeholder?: string;
  inputAriaLabel?: string;
  listAriaLabel?: string;
  emptyMessage?: string;
  useForm?: boolean;
  className?: string;
  itemClassName?: string;
}

/** Shared add-item input + removable checklist rows used by Settings and Alarm Editor. */
export function ChecklistInputList({
  items,
  onAdd,
  onRemove,
  placeholder = "Add item",
  inputAriaLabel = "Checklist item",
  listAriaLabel,
  emptyMessage,
  useForm = false,
  className,
  itemClassName,
}: ChecklistInputListProps) {
  const [draft, setDraft] = useState("");

  const submit = () => {
    const trimmed = draft.trim();
    if (!trimmed) return;
    onAdd(trimmed);
    setDraft("");
  };

  const handleFormSubmit = (event: FormEvent) => {
    event.preventDefault();
    submit();
  };

  const inputRow = (
    <>
      <Input
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={
          useForm
            ? undefined
            : (event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  submit();
                }
              }
        }
        placeholder={placeholder}
        aria-label={inputAriaLabel}
        className="flex-1"
      />
      <Button.Root
        type={useForm ? "submit" : "button"}
        variant="tonal"
        size="md"
        onClick={useForm ? undefined : submit}
      >
        <Button.Icon name="plus" />
        <Button.Label>Add</Button.Label>
      </Button.Root>
    </>
  );

  return (
    <div className={cn("space-y-3", className)}>
      {useForm ? (
        <form onSubmit={handleFormSubmit} className="flex gap-2">
          {inputRow}
        </form>
      ) : (
        <div className="flex gap-2">{inputRow}</div>
      )}

      {items.length === 0 ? (
        emptyMessage ? (
          <Typography as="p" variant="body-sm" tone="muted">
            {emptyMessage}
          </Typography>
        ) : null
      ) : (
        <ul className="space-y-2" aria-label={listAriaLabel}>
          {items.map((item) => (
            <li
              key={item.id}
              className={cn(
                "flex items-center justify-between rounded-xl bg-surface-container px-3.5 py-2",
                itemClassName,
              )}
            >
              <Typography variant="body-md">{item.label}</Typography>
              <IconButton
                type="button"
                icon="trash"
                variant="destructive-ghost"
                size="sm"
                onClick={() => onRemove(item.id)}
                aria-label={`Remove ${item.label}`}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
