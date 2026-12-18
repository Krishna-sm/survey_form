import { normalizeWeekdays } from "@survey-form/lib/date";
import { useCallback, useState } from "react";
import { createId } from "../../../utils/id";
import {
  loadAlarmTemplates,
  openAlarmPopupWindow,
  saveAlarmTemplates,
} from "../api/alarm-templates-api";
import type {
  AlarmTemplateDraft,
  AlarmTemplateItem,
} from "../types/alarm-template";

export function useAlarmTemplates(initialTemplates?: AlarmTemplateItem[]) {
  const [templates, setTemplates] = useState<AlarmTemplateItem[]>(
    () => initialTemplates ?? loadAlarmTemplates(),
  );
  const [editingTemplate, setEditingTemplate] =
    useState<AlarmTemplateItem | null>(null);
  const [isEditorOpen, setIsEditorOpen] = useState(false);

  const commit = useCallback((next: AlarmTemplateItem[]) => {
    setTemplates(next);
    saveAlarmTemplates(next);
  }, []);

  const toggleTemplate = useCallback(
    (id: string, isEnabled: boolean) => {
      commit(
        templates.map((tpl) => (tpl.id === id ? { ...tpl, isEnabled } : tpl)),
      );
    },
    [commit, templates],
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

      if (draft.id) {
        commit(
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
        commit([created, ...templates]);
      }
      closeEditor();
    },
    [closeEditor, commit, templates],
  );

  const deleteTemplate = useCallback(
    (id: string) => {
      commit(templates.filter((tpl) => tpl.id !== id));
      closeEditor();
    },
    [closeEditor, commit, templates],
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
