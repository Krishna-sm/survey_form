import type { RecordStatus } from "@survey-form/types";

const STATUS_STYLES: Record<RecordStatus, string> = {
  COMPLETED: "bg-emerald-100 text-emerald-800 border-emerald-200",
  SNOOZED: "bg-amber-100 text-amber-800 border-amber-200",
  DISMISSED: "bg-slate-100 text-slate-700 border-slate-200",
};

export function StatusBadge({ status }: { status: RecordStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLES[status]}`}
    >
      {status}
    </span>
  );
}
