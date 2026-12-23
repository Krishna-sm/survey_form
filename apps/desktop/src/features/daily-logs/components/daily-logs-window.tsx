import {
  DATE_PATTERNS,
  formatDayBadge,
  formatIsoTimestamp,
  getTodayDateIso,
} from "@survey-form/lib/date";
import { Badge, LoadingState } from "@survey-form/ui";
import { Activity, useEffect, useState } from "react";
import { PageLayout } from "../../../components/page-layout";
import { useDailyLogs } from "../hooks/use-daily-logs";
import type { DailyLog } from "../types/daily-logs";
import { DailyLogsCalendarStrip } from "./daily-logs-calendar-strip";
import { DailyLogsEntriesCard } from "./daily-logs-entries-card";
import { DailyLogsSummaryCard } from "./daily-logs-summary-card";

export interface DailyLogsWindowProps {
  logDate?: string;
  initialLog?: DailyLog | null;
  autoSaveDelayMs?: number;
}

/** Side-by-side Daily Logs view with horizontal calendar strip, inline empty state, and keyup auto-save. */
export function DailyLogsWindow({
  logDate,
  initialLog,
  autoSaveDelayMs,
}: DailyLogsWindowProps) {
  const [selectedDate, setSelectedDate] = useState(
    () => logDate ?? initialLog?.logDate ?? getTodayDateIso(),
  );

  useEffect(() => {
    if (logDate) {
      setSelectedDate(logDate);
    }
  }, [logDate]);

  const {
    items,
    summary,
    isLoading,
    isSaving,
    isPendingSave,
    hasSavedLog,
    lastSavedAt,
    error,
    addItem,
    toggleItem,
    removeItem,
    setSummary,
    handleSummaryKeyUp,
  } = useDailyLogs({
    logDate: selectedDate,
    initialLog:
      initialLog !== undefined &&
      (initialLog === null || initialLog.logDate === selectedDate) &&
      selectedDate === (logDate ?? initialLog?.logDate ?? selectedDate)
        ? initialLog
        : undefined,
    autoSaveDelayMs,
  });

  const dayBadgeLabel = formatDayBadge(selectedDate);
  const lastSavedTimeLabel = lastSavedAt
    ? formatIsoTimestamp(lastSavedAt, DATE_PATTERNS.TIME_12H)
    : null;

  const statusBadge =
    isSaving || isPendingSave
      ? { variant: "warning" as const, label: "Saving..." }
      : hasSavedLog && lastSavedTimeLabel
        ? {
            variant: "success" as const,
            label: `Saved ${lastSavedTimeLabel}`,
          }
        : null;

  return (
    <PageLayout.Root>
      <PageLayout.Header>
        <div className="flex min-w-0 items-center gap-3">
          <PageLayout.Title>Daily Logs</PageLayout.Title>
          {statusBadge ? (
            <Badge
              variant={statusBadge.variant}
              aria-live="polite"
              className="tabular-nums"
            >
              {statusBadge.label}
            </Badge>
          ) : null}
        </div>

        <Badge variant="surface" className="tabular-nums">
          {dayBadgeLabel}
        </Badge>
      </PageLayout.Header>

      <DailyLogsCalendarStrip
        selectedDate={selectedDate}
        onSelectDate={setSelectedDate}
        className="mb-5"
      />

      <Activity mode={error ? "visible" : "hidden"}>
        <div
          role="alert"
          className="mb-4 rounded-2xl bg-error-container px-4 py-2.5 text-sm text-on-error-container"
        >
          {error}
        </div>
      </Activity>

      {isLoading ? (
        <LoadingState
          ariaLabel="Loading daily logs"
          label="Loading daily logs"
        />
      ) : (
        <PageLayout.Content ariaLabel="Logs and summary">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 lg:items-start">
            <DailyLogsEntriesCard
              items={items}
              onAdd={addItem}
              onToggle={toggleItem}
              onRemove={removeItem}
            />

            <DailyLogsSummaryCard
              value={summary}
              onChange={setSummary}
              onKeyUp={handleSummaryKeyUp}
            />
          </div>
        </PageLayout.Content>
      )}
    </PageLayout.Root>
  );
}
