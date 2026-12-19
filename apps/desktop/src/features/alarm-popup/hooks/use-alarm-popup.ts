import { useCallback, useRef, useState } from "react";
import { dismissAlarmPopup } from "../api/alarm-popup-api";
import type {
  AlarmDismissAction,
  AlarmPopupPayload,
} from "../types/alarm-popup";

export function useAlarmPopup(
  payload: AlarmPopupPayload,
  onDismissed?: (
    action: AlarmDismissAction,
    checkedIds: string[],
    note?: string,
  ) => void,
) {
  const [checkedIds, setCheckedIds] = useState<string[]>([]);
  const [note, setNoteState] = useState("");
  const [todayOff, setTodayOffState] = useState(false);
  const [dismissedAction, setDismissedAction] =
    useState<AlarmDismissAction | null>(null);
  const isDismissingRef = useRef(false);

  const isPreview = !payload.scheduledFor;
  const todayStatus = payload.todayStatus;
  const canSubmitToday = Boolean(
    isPreview &&
    todayStatus?.isEnabled !== false &&
    todayStatus?.isScheduledToday &&
    !todayStatus.isCompletedToday,
  );

  const toggleTodo = useCallback((todoId: string, checked: boolean) => {
    if (isDismissingRef.current) return;
    setCheckedIds((prev) =>
      checked
        ? prev.includes(todoId)
          ? prev
          : [...prev, todoId]
        : prev.filter((id) => id !== todoId),
    );
  }, []);

  const setNote = useCallback((value: string) => {
    if (isDismissingRef.current) return;
    setNoteState(value);
  }, []);

  const setTodayOff = useCallback(
    (checked: boolean) => {
      if (isDismissingRef.current || !canSubmitToday) return;
      setTodayOffState(checked);
    },
    [canSubmitToday],
  );

  const snooze = useCallback(async () => {
    if (isDismissingRef.current || payload.snoozeMinutes === null) return;
    isDismissingRef.current = true;
    setDismissedAction("snooze");
    try {
      await dismissAlarmPopup("snooze", payload.templateId, {
        scheduledFor: payload.scheduledFor,
      });
      onDismissed?.("snooze", checkedIds);
    } catch (error) {
      isDismissingRef.current = false;
      setDismissedAction(null);
      throw error;
    }
  }, [
    checkedIds,
    onDismissed,
    payload.scheduledFor,
    payload.snoozeMinutes,
    payload.templateId,
  ]);

  const complete = useCallback(async () => {
    if (isDismissingRef.current) return;
    isDismissingRef.current = true;
    setDismissedAction("complete");
    const checkedItems = payload.todos.filter((todo) =>
      checkedIds.includes(todo.id),
    );
    const trimmedNote = note.trim();
    const effectiveScheduledFor =
      payload.scheduledFor ??
      (canSubmitToday && todayOff ? todayStatus?.scheduledFor : undefined);
    try {
      await dismissAlarmPopup("complete", payload.templateId, {
        scheduledFor: effectiveScheduledFor,
        checkedItems,
        ...(trimmedNote ? { note: trimmedNote } : {}),
      });
      onDismissed?.("complete", checkedIds, trimmedNote || undefined);
    } catch (error) {
      isDismissingRef.current = false;
      setDismissedAction(null);
      throw error;
    }
  }, [
    canSubmitToday,
    checkedIds,
    note,
    onDismissed,
    payload.scheduledFor,
    payload.templateId,
    payload.todos,
    todayOff,
    todayStatus?.scheduledFor,
  ]);

  return {
    checkedIds,
    note,
    todayOff,
    isPreview,
    canSubmitToday,
    dismissedAction,
    toggleTodo,
    setNote,
    setTodayOff,
    snooze,
    complete,
  };
}
