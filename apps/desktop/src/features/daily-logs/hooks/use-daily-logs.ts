import { getTodayDateIso } from "@survey-form/lib/date";
import { useCallback, useEffect, useRef, useState } from "react";
import { createId } from "../../../utils/id";
import { fetchDailyLog, saveDailyLog } from "../api/daily-logs-api";
import type { DailyLog, DailyLogItem } from "../types/daily-logs";

export interface UseDailyLogsOptions {
  logDate?: string;
  initialLog?: DailyLog | null;
  autoSaveDelayMs?: number;
}

const DEFAULT_AUTO_SAVE_DELAY_MS = 350;

/** Manages today's daily log entries and summary with debounced keyup auto-save. */
export function useDailyLogs(options: UseDailyLogsOptions = {}) {
  const hasSeed = options.initialLog !== undefined;
  const autoSaveDelayMs = options.autoSaveDelayMs ?? DEFAULT_AUTO_SAVE_DELAY_MS;
  const logDate =
    options.logDate ?? options.initialLog?.logDate ?? getTodayDateIso();

  const [savedLog, setSavedLog] = useState<DailyLog | null>(
    options.initialLog ?? null,
  );
  const [items, setItems] = useState<DailyLogItem[]>(
    () => options.initialLog?.items.map((item) => ({ ...item })) ?? [],
  );
  const [summary, setSummaryState] = useState(
    () => options.initialLog?.summary ?? "",
  );
  const [isLoading, setIsLoading] = useState(!hasSeed);
  const [isSaving, setIsSaving] = useState(false);
  const [isPendingSave, setIsPendingSave] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const itemsRef = useRef<DailyLogItem[]>(items);
  const summaryRef = useRef<string>(summary);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mountedRef = useRef(true);
  const saveSeqRef = useRef(0);

  itemsRef.current = items;
  summaryRef.current = summary;

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (hasSeed) return;
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
      setIsPendingSave(false);
    }
    let active = true;
    saveSeqRef.current += 1;
    setIsLoading(true);
    setIsSaving(false);
    setError(null);

    fetchDailyLog(logDate)
      .then((loaded) => {
        if (!active) return;
        const nextItems = loaded?.items.map((item) => ({ ...item })) ?? [];
        const nextSummary = loaded?.summary ?? "";
        itemsRef.current = nextItems;
        summaryRef.current = nextSummary;
        setSavedLog(loaded);
        setItems(nextItems);
        setSummaryState(nextSummary);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : String(err));
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [hasSeed, logDate]);

  const persist = useCallback(
    async (nextItems: DailyLogItem[], nextSummary: string) => {
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      const seq = ++saveSeqRef.current;
      setIsPendingSave(false);
      setIsSaving(true);
      setError(null);
      try {
        const saved = await saveDailyLog({
          logDate,
          items: nextItems,
          summary: nextSummary,
        });
        if (!mountedRef.current || seq !== saveSeqRef.current) return saved;
        setSavedLog(saved);
        return saved;
      } catch (err: unknown) {
        if (mountedRef.current && seq === saveSeqRef.current) {
          setError(err instanceof Error ? err.message : String(err));
        }
        return null;
      } finally {
        if (mountedRef.current && seq === saveSeqRef.current) {
          setIsSaving(false);
        }
      }
    },
    [logDate],
  );

  const scheduleAutoSave = useCallback(() => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
    }
    setIsPendingSave(true);
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      void persist(itemsRef.current, summaryRef.current);
    }, autoSaveDelayMs);
  }, [autoSaveDelayMs, persist]);

  const addItem = useCallback(
    (rawLabel: string) => {
      const label = rawLabel.trim();
      if (!label) return;
      const nextItems = [
        ...itemsRef.current,
        { id: createId(), label, isDone: false },
      ];
      itemsRef.current = nextItems;
      setItems(nextItems);
      void persist(nextItems, summaryRef.current);
    },
    [persist],
  );

  const toggleItem = useCallback(
    (id: string) => {
      const nextItems = itemsRef.current.map((item) =>
        item.id === id ? { ...item, isDone: !item.isDone } : item,
      );
      itemsRef.current = nextItems;
      setItems(nextItems);
      void persist(nextItems, summaryRef.current);
    },
    [persist],
  );

  const removeItem = useCallback(
    (id: string) => {
      const nextItems = itemsRef.current.filter((item) => item.id !== id);
      itemsRef.current = nextItems;
      setItems(nextItems);
      void persist(nextItems, summaryRef.current);
    },
    [persist],
  );

  const setSummary = useCallback((next: string) => {
    summaryRef.current = next;
    setSummaryState(next);
  }, []);

  const handleSummaryKeyUp = useCallback(() => {
    scheduleAutoSave();
  }, [scheduleAutoSave]);

  return {
    logDate,
    items,
    summary,
    savedLog,
    isLoading,
    isSaving,
    isPendingSave,
    hasSavedLog: savedLog !== null,
    lastSavedAt: savedLog?.updatedAt ?? null,
    error,
    addItem,
    toggleItem,
    removeItem,
    setSummary,
    handleSummaryKeyUp,
  };
}
