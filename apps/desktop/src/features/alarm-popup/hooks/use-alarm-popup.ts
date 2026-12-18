import { useCallback, useState } from "react";
import { dismissAlarmPopup } from "../api/alarm-popup-api";
import type {
  AlarmDismissAction,
  AlarmPopupPayload,
} from "../types/alarm-popup";

export function useAlarmPopup(
  payload: AlarmPopupPayload,
  onDismissed?: (action: AlarmDismissAction, checkedIds: string[]) => void,
) {
  const [checkedIds, setCheckedIds] = useState<string[]>([]);
  const [dismissedAction, setDismissedAction] =
    useState<AlarmDismissAction | null>(null);

  const toggleTodo = useCallback((todoId: string, checked: boolean) => {
    setCheckedIds((prev) =>
      checked
        ? prev.includes(todoId)
          ? prev
          : [...prev, todoId]
        : prev.filter((id) => id !== todoId),
    );
  }, []);

  const snooze = useCallback(async () => {
    setDismissedAction("snooze");
    await dismissAlarmPopup("snooze", payload.templateId);
    onDismissed?.("snooze", checkedIds);
  }, [checkedIds, onDismissed, payload.templateId]);

  const complete = useCallback(async () => {
    setDismissedAction("complete");
    await dismissAlarmPopup("complete", payload.templateId);
    onDismissed?.("complete", checkedIds);
  }, [checkedIds, onDismissed, payload.templateId]);

  return {
    checkedIds,
    dismissedAction,
    toggleTodo,
    snooze,
    complete,
  };
}
