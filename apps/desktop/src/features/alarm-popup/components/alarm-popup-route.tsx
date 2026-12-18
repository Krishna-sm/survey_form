import { useEffect, useState } from "react";
import { isTauriRuntime } from "../../alarm-templates/api/alarm-templates-api";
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

  useEffect(() => {
    if (!isTauriRuntime()) return;
    let active = true;
    void fetchAlarmPopupPayload(templateId, scheduledFor).then((loaded) => {
      if (active) setPayload(loaded);
    });
    return () => {
      active = false;
    };
  }, [scheduledFor, templateId]);

  if (!payload) return null;
  return <AlarmPopupWindow payload={payload} />;
}
