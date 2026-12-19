import { Typography } from "@survey-form/ui";

export interface EmptyPopupTodosStateProps {
  isPreview?: boolean;
}

/** Material 3 empty-state illustration when an alarm has no checklist items. */
export function EmptyPopupTodosState({
  isPreview = false,
}: EmptyPopupTodosStateProps) {
  return (
    <section
      aria-label="Empty alarm checklist"
      className="flex flex-1 flex-col items-center justify-center gap-4 text-center"
    >
      <div className="flex size-28 items-center justify-center rounded-full bg-primary-container/50">
        <svg role="img" viewBox="0 0 120 120" fill="none" className="size-20">
          <title>No checklist items illustration</title>
          <rect
            x="26"
            y="22"
            width="68"
            height="78"
            rx="14"
            fill="var(--md-sys-color-surface-container-high)"
            stroke="var(--md-sys-color-primary)"
            strokeWidth="3.5"
          />
          <rect
            x="44"
            y="14"
            width="32"
            height="14"
            rx="7"
            fill="var(--md-sys-color-primary-container)"
            stroke="var(--md-sys-color-primary)"
            strokeWidth="3"
          />
          <path
            d="M42 52h36M42 68h24M42 84h28"
            stroke="var(--md-sys-color-outline)"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <circle
            cx="86"
            cy="82"
            r="14"
            fill="var(--md-sys-color-primary-container)"
            stroke="var(--md-sys-color-primary)"
            strokeWidth="3"
          />
          <path
            d="m80 82 4 4 8-8"
            stroke="var(--md-sys-color-primary)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      <div className="max-w-xs space-y-1">
        <Typography as="h2" variant="title-md">
          No checklist items
        </Typography>
        <Typography variant="body-sm" tone="muted">
          {isPreview
            ? "Close this window or slide Complete to dismiss this preview."
            : "Use Snooze or slide Complete to dismiss this alarm."}
        </Typography>
      </div>
    </section>
  );
}
