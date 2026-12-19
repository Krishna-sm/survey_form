import { EmptyState, LoadingState } from "@survey-form/ui";
import { useEffect, useState } from "react";
import { isTauriRuntime } from "../../../utils/runtime";
import {
  fetchAlarmPopupPayload,
  loadAlarmPopupPayload,
} from "../api/alarm-popup-api";
import type { AlarmPopupPayload } from "../types/alarm-popup";
import { AlarmPopupWindow } from "./alarm-popup-window";

export interface AlarmPopupRouteProps {
  templateId: string | null;
  scheduledFor: string | null;
}

/** Route loader for the popup window: hydrates from SQLite in Tauri or localStorage outside Tauri. */
export function AlarmPopupRoute({
  templateId,
  scheduledFor,
}: AlarmPopupRouteProps) {
  const [payload, setPayload] = useState<AlarmPopupPayload | null>(() =>
    isTauriRuntime() ? null : loadAlarmPopupPayload(templateId, scheduledFor),
  );
  const [isLoading, setIsLoading] = useState(() => isTauriRuntime());
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isTauriRuntime()) return;
    let active = true;
    setIsLoading(true);
    setError(null);
    void fetchAlarmPopupPayload(templateId, scheduledFor)
      .then((loaded) => {
        if (active) setPayload(loaded);
      })
      .catch((err: unknown) => {
        if (active) {
          setError(err instanceof Error ? err.message : "Failed to load alarm");
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [scheduledFor, templateId]);

  if (isLoading) {
    return (
      <main className="flex h-screen bg-surface p-8 text-on-surface">
        <LoadingState ariaLabel="Loading alarm" label="Loading alarm" />
      </main>
    );
  }

  if (!payload) {
    return (
      <main className="flex h-screen bg-surface p-8 text-on-surface">
        <EmptyState
          ariaLabel="Alarm unavailable"
          title="Alarm unavailable"
          description={error ?? "This alarm could not be found."}
          compact
        />
      </main>
    );
  }

  return <AlarmPopupWindow payload={payload} />;
}
