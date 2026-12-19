import { normalizeWeekdays } from "@survey-form/lib/date";
import { useCallback, useEffect, useState } from "react";
import { createId } from "../../../utils/id";
import { isTauriRuntime } from "../../../utils/runtime";
import {
  createAlarmTemplateRecord,
  deleteAlarmTemplateRecord,
  fetchAlarmTemplates,
  loadAlarmTemplates,
  openAlarmPopupWindow,
  toggleAlarmTemplateRecord,
  updateAlarmTemplateRecord,
} from "../api/alarm-templates-api";
import type {
  AlarmTemplateDraft,
  AlarmTemplateItem,
} from "../types/alarm-template";

export function useAlarmTemplates(initialTemplates?: AlarmTemplateItem[]) {
  const isControlledFixtures = initialTemplates !== undefined;
  const [templates, setTemplates] = useState<AlarmTemplateItem[]>(
    () => initialTemplates ?? (isTauriRuntime() ? [] : loadAlarmTemplates()),
  );
  const [isLoading, setIsLoading] = useState(
    () => !isControlledFixtures && isTauriRuntime(),
  );
  const [error, setError] = useState<string | null>(null);
  const [editingTemplate, setEditingTemplate] =
    useState<AlarmTemplateItem | null>(null);
  const [isEditorOpen, setIsEditorOpen] = useState(false);

  useEffect(() => {
    if (isControlledFixtures || !isTauriRuntime()) return;
    let active = true;

    void fetchAlarmTemplates()
      .then((loaded) => {
        if (!active) return;
        setTemplates(loaded);
        setError(null);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Failed to load alarms");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isControlledFixtures]);

  const toggleTemplate = useCallback(
    (id: string, isEnabled: boolean) => {
      const previousState = !isEnabled;
      setTemplates((prev) =>
        prev.map((tpl) => (tpl.id === id ? { ...tpl, isEnabled } : tpl)),
      );

      if (isControlledFixtures) return;

      void toggleAlarmTemplateRecord(id, isEnabled)
        .then((updated) => {
          if (!updated) return;
          setTemplates((prev) =>
            prev.map((tpl) => (tpl.id === id ? updated : tpl)),
          );
          setError(null);
        })
        .catch((err: unknown) => {
          // Revert optimistic toggle if persistence fails.
          setTemplates((prev) =>
            prev.map((tpl) =>
              tpl.id === id ? { ...tpl, isEnabled: previousState } : tpl,
            ),
          );
          setError(
            err instanceof Error ? err.message : "Failed to update alarm",
          );
        });
    },
    [isControlledFixtures],
  );

  const openNewEditor = useCallback(() => {
    setEditingTemplate(null);
    setIsEditorOpen(true);
  }, []);

  const openEditEditor = useCallback((template: AlarmTemplateItem) => {
    setEditingTemplate(template);
    setIsEditorOpen(true);
  }, []);

  const closeEditor = useCallback(() => {
    setIsEditorOpen(false);
    setEditingTemplate(null);
  }, []);

  const saveTemplate = useCallback(
    (draft: AlarmTemplateDraft) => {
      const weekdays = normalizeWeekdays(draft.weekdays ?? []);

      if (isControlledFixtures) {
        if (draft.id) {
          setTemplates((prev) =>
            prev.map((tpl) =>
              tpl.id === draft.id
                ? {
                    ...tpl,
                    alarmTime: draft.alarmTime,
                    snoozeMinutes: draft.snoozeMinutes,
                    weekdays,
                    todos: draft.todos,
                  }
                : tpl,
            ),
          );
        } else {
          const created: AlarmTemplateItem = {
            id: createId(),
            alarmTime: draft.alarmTime,
            snoozeMinutes: draft.snoozeMinutes,
            isEnabled: draft.isEnabled ?? true,
            weekdays,
            todos: draft.todos,
          };
          setTemplates((prev) => [created, ...prev]);
        }
        closeEditor();
        return;
      }

      const operation = draft.id
        ? updateAlarmTemplateRecord({ ...draft, id: draft.id, weekdays })
        : createAlarmTemplateRecord({ ...draft, weekdays });

      void operation
        .then((saved) => {
          setTemplates((prev) =>
            draft.id
              ? prev.map((tpl) => (tpl.id === saved.id ? saved : tpl))
              : [saved, ...prev],
          );
          setError(null);
          closeEditor();
        })
        .catch((err: unknown) => {
          setError(err instanceof Error ? err.message : "Failed to save alarm");
        });
    },
    [closeEditor, isControlledFixtures],
  );

  const deleteTemplate = useCallback(
    (id: string) => {
      if (isControlledFixtures) {
        setTemplates((prev) => prev.filter((tpl) => tpl.id !== id));
        closeEditor();
        return;
      }

      void deleteAlarmTemplateRecord(id)
        .then(() => {
          setTemplates((prev) => prev.filter((tpl) => tpl.id !== id));
          setError(null);
          closeEditor();
        })
        .catch((err: unknown) => {
          setError(
            err instanceof Error ? err.message : "Failed to delete alarm",
          );
        });
    },
    [closeEditor, isControlledFixtures],
  );

  const triggerPopup = useCallback((template: AlarmTemplateItem) => {
    return openAlarmPopupWindow(template);
  }, []);

  return {
    templates,
    isLoading,
    error,
    editingTemplate,
    isEditorOpen,
    toggleTemplate,
    openNewEditor,
    openEditEditor,
    closeEditor,
    saveTemplate,
    deleteTemplate,
    triggerPopup,
  };
}
