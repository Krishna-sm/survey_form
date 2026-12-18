import { normalizeWeekdays } from "@survey-form/lib/date";
import { useCallback, useEffect, useState } from "react";
import { createId } from "../../../utils/id";
import {
  createAlarmTemplateRecord,
  deleteAlarmTemplateRecord,
  fetchAlarmTemplates,
  isTauriRuntime,
  loadAlarmTemplates,
  openAlarmPopupWindow,
  saveAlarmTemplates,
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
  const [editingTemplate, setEditingTemplate] =
    useState<AlarmTemplateItem | null>(null);
  const [isEditorOpen, setIsEditorOpen] = useState(false);

  useEffect(() => {
    if (isControlledFixtures || !isTauriRuntime()) return;
    let active = true;
    void fetchAlarmTemplates().then((loaded) => {
      if (active) setTemplates(loaded);
    });
    return () => {
      active = false;
    };
  }, [isControlledFixtures]);

  const commitLocal = useCallback((next: AlarmTemplateItem[]) => {
    setTemplates(next);
    saveAlarmTemplates(next);
  }, []);

  const toggleTemplate = useCallback(
    (id: string, isEnabled: boolean) => {
      if (!isControlledFixtures && isTauriRuntime()) {
        setTemplates((prev) =>
          prev.map((tpl) => (tpl.id === id ? { ...tpl, isEnabled } : tpl)),
        );
        void toggleAlarmTemplateRecord(id, isEnabled).then((updated) => {
          if (!updated) return;
          setTemplates((prev) =>
            prev.map((tpl) => (tpl.id === id ? updated : tpl)),
          );
        });
        return;
      }

      commitLocal(
        templates.map((tpl) => (tpl.id === id ? { ...tpl, isEnabled } : tpl)),
      );
    },
    [commitLocal, isControlledFixtures, templates],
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

      if (!isControlledFixtures && isTauriRuntime()) {
        const operation = draft.id
          ? updateAlarmTemplateRecord({ ...draft, id: draft.id, weekdays })
          : createAlarmTemplateRecord({ ...draft, weekdays });

        void operation.then((saved) => {
          setTemplates((prev) =>
            draft.id
              ? prev.map((tpl) => (tpl.id === saved.id ? saved : tpl))
              : [saved, ...prev],
          );
          closeEditor();
        });
        return;
      }

      if (draft.id) {
        commitLocal(
          templates.map((tpl) =>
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
        commitLocal([created, ...templates]);
      }
      closeEditor();
    },
    [closeEditor, commitLocal, isControlledFixtures, templates],
  );

  const deleteTemplate = useCallback(
    (id: string) => {
      if (!isControlledFixtures && isTauriRuntime()) {
        void deleteAlarmTemplateRecord(id).then(() => {
          setTemplates((prev) => prev.filter((tpl) => tpl.id !== id));
          closeEditor();
        });
        return;
      }

      commitLocal(templates.filter((tpl) => tpl.id !== id));
      closeEditor();
    },
    [closeEditor, commitLocal, isControlledFixtures, templates],
  );

  const triggerPopup = useCallback((template: AlarmTemplateItem) => {
    return openAlarmPopupWindow(template);
  }, []);

  return {
    templates,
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
