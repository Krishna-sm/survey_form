import {
  DATE_PATTERNS,
  formatAlarmSchedule,
  formatDateInput,
} from "@survey-form/lib/date";
import {
  Button,
  Card,
  Icon,
  Switch,
  Tooltip,
  Typography,
} from "@survey-form/ui";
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

  const isEmpty = templates.length === 0;

  const handlePreview = (template: AlarmTemplateItem) => {
    if (onPreviewPopup) {
      onPreviewPopup(template);
      return;
    }
    void triggerPopup(template);
  };

  return (
    <Tooltip.Provider delay={150}>
      <main className="flex h-full min-h-full w-full max-w-5xl flex-col bg-surface p-8 text-on-surface">
        {!isEmpty ? (
          <header className="mb-6 flex min-h-10 items-center justify-between gap-4">
            <Typography as="h1" variant="title-lg">
              Alarms
            </Typography>
            <Button.Root variant="tonal" size="md" onClick={openNewEditor}>
              <Button.Icon name="plus" />
              <Button.Label>Add New</Button.Label>
            </Button.Root>
          </header>
        ) : null}

        {isEmpty ? (
          <EmptyAlarmsState onAddNew={openNewEditor} />
        ) : (
          <section
            className="-mx-2 flex-1 space-y-3 overflow-y-auto px-2 py-2"
            aria-label="Alarms"
          >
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
                  className="transition-all duration-200 ease-emphasized"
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
                      {scheduleSummary ? (
                        <Typography as="span" variant="body-sm" tone="muted">
                          {scheduleSummary}
                        </Typography>
                      ) : null}
                    </button>

                    <div className="flex items-center gap-3">
                      <Tooltip.Root>
                        <Tooltip.Trigger
                          render={
                            <button
                              type="button"
                              onClick={() => handlePreview(template)}
                              aria-label={`Test ${label} alarm`}
                              className="cursor-pointer rounded-full p-2 text-on-surface-variant transition-colors duration-150 hover:bg-surface-high hover:text-primary"
                            >
                              <Icon name="bell" size="sm" />
                            </button>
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
          </section>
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
      </main>
    </Tooltip.Provider>
  );
}
