import { Button, Typography } from "@survey-form/ui";

export interface EmptyHistoryStateProps {
  selectedDateLabel: string | null;
  onClearFilter?: () => void;
}

/** Material 3 Indigo empty-state illustration for History (overall or filtered date). */
export function EmptyHistoryState({
  selectedDateLabel,
  onClearFilter,
}: EmptyHistoryStateProps) {
  return (
    <section
      aria-label="Empty history"
      className="flex flex-1 flex-col items-center justify-center gap-5 py-12 text-center"
    >
      <div className="flex size-32 items-center justify-center rounded-full bg-primary-container/50">
        <svg role="img" viewBox="0 0 120 120" fill="none" className="size-24">
          <title>No history illustration</title>
          <rect
            x="24"
            y="24"
            width="72"
            height="74"
            rx="14"
            fill="var(--md-sys-color-surface-container-high)"
            stroke="var(--md-sys-color-primary)"
            strokeWidth="3.5"
          />
          <path
            d="M24 44h72"
            stroke="var(--md-sys-color-primary)"
            strokeWidth="3"
          />
          <path
            d="M42 18v12M78 18v12"
            stroke="var(--md-sys-color-primary)"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <path
            d="M42 62h36M42 78h24"
            stroke="var(--md-sys-color-outline)"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        </svg>
      </div>

      <div className="max-w-xs space-y-1.5">
        <Typography as="h2" variant="title-lg">
          {selectedDateLabel ? "No responses on this date" : "No history yet"}
        </Typography>
        <Typography variant="body-md" tone="muted">
          {selectedDateLabel
            ? `No completed alarms recorded for ${selectedDateLabel}.`
            : "Completed alarm checklists will appear here linearly by date."}
        </Typography>
      </div>

      {selectedDateLabel && onClearFilter ? (
        <Button.Root
          type="button"
          variant="tonal"
          size="md"
          onClick={onClearFilter}
        >
          <Button.Label>All dates</Button.Label>
        </Button.Root>
      ) : null}
    </section>
  );
}
