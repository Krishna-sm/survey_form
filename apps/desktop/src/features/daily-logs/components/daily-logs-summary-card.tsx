import { Textarea } from "@survey-form/ui";
import type { KeyboardEventHandler } from "react";

export interface DailyLogsSummaryCardProps {
  value: string;
  onChange: (next: string) => void;
  onKeyUp: KeyboardEventHandler<HTMLTextAreaElement>;
  disabled?: boolean;
}

/** Borderless-wrapper daily summary textarea that auto-saves after keyup. */
export function DailyLogsSummaryCard({
  value,
  onChange,
  onKeyUp,
  disabled = false,
}: DailyLogsSummaryCardProps) {
  return (
    <Textarea
      rows={10}
      value={value}
      disabled={disabled}
      aria-label="Daily summary"
      onChange={(event) => onChange(event.target.value)}
      onKeyUp={onKeyUp}
      placeholder="Write today's summary..."
      className="min-h-60"
    />
  );
}
