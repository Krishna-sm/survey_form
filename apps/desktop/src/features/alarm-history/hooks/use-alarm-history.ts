import {
  DATE_PATTERNS,
  extractDateIso,
  formatIsoTimestamp,
} from "@survey-form/lib/date";
import { useCallback, useEffect, useMemo, useState } from "react";
import { isTauriRuntime } from "../../../utils/runtime";
import {
  fetchHistoryEntries,
  loadLocalHistoryEntries,
} from "../api/alarm-history-api";
import type { HistoryDateGroup, HistoryEntry } from "../types/alarm-history";

/** Group history entries linearly by date (newest first) using centralized date-fns helpers. */
export function groupHistoryByDate(
  entries: readonly HistoryEntry[],
  selectedDate: string | null,
): HistoryDateGroup[] {
  const sorted = [...entries].sort(
    (a, b) =>
      b.scheduledFor.localeCompare(a.scheduledFor) ||
      b.completedAt.localeCompare(a.completedAt),
  );

  const grouped = new Map<string, HistoryEntry[]>();
  for (const entry of sorted) {
    const dateIso =
      extractDateIso(entry.scheduledFor) ?? extractDateIso(entry.completedAt);
    if (!dateIso) continue;
    if (selectedDate && dateIso !== selectedDate) continue;

    const bucket = grouped.get(dateIso);
    if (bucket) {
      bucket.push(entry);
    } else {
      grouped.set(dateIso, [entry]);
    }
  }

  return Array.from(grouped.entries()).map(([dateIso, groupEntries]) => ({
    dateIso,
    headingLabel: formatIsoTimestamp(
      dateIso,
      DATE_PATTERNS.DISPLAY_WEEKDAY_DATE,
    ),
    entries: groupEntries,
  }));
}

export function useAlarmHistory(initialEntries?: HistoryEntry[]) {
  const isControlledFixtures = initialEntries !== undefined;
  const [entries, setEntries] = useState<HistoryEntry[]>(
    () => initialEntries ?? (isTauriRuntime() ? [] : loadLocalHistoryEntries()),
  );
  const [isLoading, setIsLoading] = useState(
    () => !isControlledFixtures && isTauriRuntime(),
  );
  const [error, setError] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const reload = useCallback(async () => {
    if (isControlledFixtures) return;
    try {
      const loaded = await fetchHistoryEntries();
      setEntries(loaded);
      setError(null);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load history");
    }
  }, [isControlledFixtures]);

  useEffect(() => {
    if (isControlledFixtures || !isTauriRuntime()) return;
    let active = true;
    void fetchHistoryEntries()
      .then((loaded) => {
        if (!active) return;
        setEntries(loaded);
        setError(null);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Failed to load history");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [isControlledFixtures]);

  const markedDates = useMemo(() => {
    const dates = new Set<string>();
    for (const entry of entries) {
      const dateIso =
        extractDateIso(entry.scheduledFor) ?? extractDateIso(entry.completedAt);
      if (dateIso) dates.add(dateIso);
    }
    return dates;
  }, [entries]);

  const groups = useMemo(
    () => groupHistoryByDate(entries, selectedDate),
    [entries, selectedDate],
  );

  return {
    entries,
    isLoading,
    error,
    groups,
    markedDates,
    selectedDate,
    setSelectedDate,
    reload,
  };
}
