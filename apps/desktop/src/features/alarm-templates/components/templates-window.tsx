import {
  DATE_PATTERNS,
  formatAlarmSchedule,
  formatDateInput,
} from "@survey-form/lib/date";
import {
  Button,
  Card,
  IconButton,
  LoadingState,
  Switch,
  Tooltip,
  Typography,
} from "@survey-form/ui";
import { Activity } from "react";
import { PageLayout } from "../../../components/page-layout";
import type { SnoozeOption } from "../../alarm-settings/types/alarm-settings";
import { useAlarmTemplates } from "../hooks/use-alarm-templates";
import type { AlarmTemplateItem, AlarmTodo } from "../types/alarm-template";
import { AlarmEditorDialog } from "./alarm-editor-dialog";
import { EmptyAlarmsState } from "./empty-alarms-state";

export interface TemplatesWindowProps {
  initialTemplates?: AlarmTemplateItem[];
  defaultSnoozeMinutes?: SnoozeOption | null;
  defaultNotes?: AlarmTodo[];
  onPreviewPopup?: (template: AlarmTemplateItem) => void;
}

/** Default minimal main view: "Add New" and scheduled {{time}} + Switch rows. */
export function TemplatesWindow({
  initialTemplates,
  defaultSnoozeMinutes,
  defaultNotes,
  onPreviewPopup,
}: TemplatesWindowProps) {
  const {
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
  } = useAlarmTemplates(initialTemplates);

  const isEmpty = !isLoading && templates.length === 0;
  const showHeader = !isLoading && !isEmpty;

  const handlePreview = (template: AlarmTemplateItem) => {
    if (onPreviewPopup) {
      onPreviewPopup(template);
      return;
    }
    void triggerPopup(template);
  };

  return (
    <Tooltip.Provider delay={150}>
      <PageLayout.Root>
        <Activity mode={showHeader ? "visible" : "hidden"}>
          <PageLayout.Header>
            <PageLayout.Title>Alarms</PageLayout.Title>
            <Button.Root variant="tonal" size="md" onClick={openNewEditor}>
              <Button.Icon name="plus" />
              <Button.Label>Add New</Button.Label>
            </Button.Root>
          </PageLayout.Header>
        </Activity>

        <Activity mode={error ? "visible" : "hidden"}>
          <div
            role="alert"
            className="mb-4 rounded-2xl bg-error-container px-4 py-2.5 text-sm text-on-error-container"
          >
            {error}
          </div>
        </Activity>

        {isLoading ? (
          <LoadingState ariaLabel="Loading alarms" label="Loading alarms" />
        ) : isEmpty ? (
          <EmptyAlarmsState onAddNew={openNewEditor} />
        ) : (
          <PageLayout.Content ariaLabel="Alarms" className="space-y-3">
            {templates.map((template) => {
              const label = formatDateInput(
                template.alarmTime,
                DATE_PATTERNS.TIME_12H,
              );
              const scheduleSummary = formatAlarmSchedule(template.weekdays);
              return (
                <Card.Root
                  key={template.id}
                  variant={template.isEnabled ? "elevated" : "filled"}
                  className="shrink-0 transition-all duration-200 ease-emphasized"
                >
                  <div className="flex items-center justify-between px-6 py-4">
                    <button
                      type="button"
                      onClick={() => openEditEditor(template)}
                      aria-label={`Edit ${label} alarm`}
                      className="flex cursor-pointer flex-col gap-0.5 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
                    >
                      <Typography
                        as="span"
                        variant="headline-md"
                        tone={template.isEnabled ? "default" : "muted"}
                        className="tabular-nums tracking-tight"
                      >
                        {label}
                      </Typography>
                      <Activity mode={scheduleSummary ? "visible" : "hidden"}>
                        <Typography as="span" variant="body-sm" tone="muted">
                          {scheduleSummary}
                        </Typography>
                      </Activity>
                    </button>

                    <div className="flex items-center gap-3">
                      <Tooltip.Root>
                        <Tooltip.Trigger
                          render={
                            <IconButton
                              type="button"
                              icon="bell"
                              size="md"
                              onClick={() => handlePreview(template)}
                              aria-label={`Test ${label} alarm`}
                              className="hover:text-primary"
                            />
                          }
                        />
                        <Tooltip.Content>Test alarm</Tooltip.Content>
                      </Tooltip.Root>

                      <Switch.Root
                        checked={template.isEnabled}
                        onCheckedChange={(checked) =>
                          toggleTemplate(template.id, checked)
                        }
                        aria-label={`Toggle ${label} alarm`}
                      >
                        <Switch.Thumb />
                      </Switch.Root>
                    </div>
                  </div>
                </Card.Root>
              );
            })}
          </PageLayout.Content>
        )}

        <AlarmEditorDialog
          open={isEditorOpen}
          initialTemplate={editingTemplate}
          defaultSnoozeMinutes={defaultSnoozeMinutes}
          defaultNotes={defaultNotes}
          onClose={closeEditor}
          onSave={saveTemplate}
          onDelete={deleteTemplate}
        />
      </PageLayout.Root>
    </Tooltip.Provider>
  );
}
