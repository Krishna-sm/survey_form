import { Button, Typography } from "@survey-form/ui";

export interface EmptyAlarmsStateProps {
  onAddNew: () => void;
}

/** Material 3 Indigo empty-state illustration with primary CTA when no alarms exist. */
export function EmptyAlarmsState({ onAddNew }: EmptyAlarmsStateProps) {
  return (
    <section
      aria-label="Empty alarms"
      className="flex flex-1 flex-col items-center justify-center gap-5 text-center"
    >
      <div className="relative flex size-36 items-center justify-center rounded-full bg-primary-container/50">
        <svg viewBox="0 0 120 120" fill="none" className="size-24">
          <title>No alarms illustration</title>
          <circle
            cx="60"
            cy="64"
            r="36"
            fill="var(--md-sys-color-surface-container-high)"
            stroke="var(--md-sys-color-primary)"
            strokeWidth="3.5"
          />
          <path
            d="M28 34 40 24M92 34 80 24"
            stroke="var(--md-sys-color-primary)"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path
            d="M36 94 29 102M84 94 91 102"
            stroke="var(--md-sys-color-outline)"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <path
            d="M60 44v20l13 8"
            stroke="var(--md-sys-color-primary)"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="60" cy="64" r="4" fill="var(--md-sys-color-primary)" />
          <circle
            cx="93"
            cy="37"
            r="10"
            fill="var(--md-sys-color-primary-container)"
            stroke="var(--md-sys-color-primary)"
            strokeWidth="2.5"
          />
          <path
            d="M93 33v8M89 37h8"
            stroke="var(--md-sys-color-primary)"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>
      </div>

      <div className="max-w-xs space-y-1.5">
        <Typography as="h2" variant="title-lg">
          No alarms yet
        </Typography>
        <Typography variant="body-md" tone="muted">
          Create an alarm template to pop up your daily checklist on schedule.
        </Typography>
      </div>

      <Button.Root variant="filled" size="lg" onClick={onAddNew}>
        <Button.Icon name="plus" />
        <Button.Label>Add New</Button.Label>
      </Button.Root>
    </section>
  );
}
