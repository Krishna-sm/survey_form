import type { RecordStatus } from "@survey-form/types";

const STATUS_STYLES: Record<RecordStatus, string> = {
  COMPLETED: "bg-success-container text-on-success-container border-success/30",
  SNOOZED: "bg-warning-container text-on-warning-container border-warning/30",
  DISMISSED:
    "bg-surface-container text-on-surface-variant border-outline-variant",
};

export function StatusBadge({ status }: { status: RecordStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors duration-150 ease-emphasized ${STATUS_STYLES[status]}`}
    >
      {status}
    </span>
  );
}
