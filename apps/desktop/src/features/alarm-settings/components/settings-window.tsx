import {
  Button,
  Card,
  Icon,
  type IconName,
  Select,
  Switch,
  Tabs,
  Typography,
} from "@survey-form/ui";
import { type FormEvent, useState } from "react";
import { APP_VERSION } from "../../../utils/app-metadata";
import { useAlarmSettings } from "../hooks/use-alarm-settings";
import type {
  AppearanceMode,
  AppSettings,
  SnoozeOption,
} from "../types/alarm-settings";

export interface SettingsWindowProps {
  initialSettings?: AppSettings;
  settings?: AppSettings;
  appVersion?: string;
  onThemeChange?: (mode: AppearanceMode) => void;
  onNotificationsChange?: (enabled: boolean) => void;
  onDefaultSnoozeChange?: (minutes: SnoozeOption | null) => void;
  onAddDefaultNote?: (label: string) => void;
  onRemoveDefaultNote?: (id: string) => void;
}

const APPEARANCE_OPTIONS: readonly {
  value: AppearanceMode;
  label: string;
  icon: IconName;
}[] = [
  { value: "system", label: "System", icon: "laptop" },
  { value: "light", label: "Light", icon: "sun" },
  { value: "dark", label: "Dark", icon: "moon" },
];

const SNOOZE_OPTIONS: readonly SnoozeOption[] = [5, 10, 15];

const SNOOZE_ITEMS: Record<string, string> = {
  none: "None",
  "5": "5 min",
  "10": "10 min",
  "15": "15 min",
};

/** Application settings view for Appearance, Notification, Default Snooze Time, and Default Notes. */
export function SettingsWindow({
  initialSettings,
  settings: controlledSettings,
  appVersion: controlledVersion,
  onThemeChange,
  onNotificationsChange,
  onDefaultSnoozeChange,
  onAddDefaultNote,
  onRemoveDefaultNote,
}: SettingsWindowProps) {
  const isControlled = controlledSettings !== undefined;
  const internal = useAlarmSettings({
    initialSettings,
    disabled: isControlled,
  });

  const activeSettings = controlledSettings ?? internal.settings;
  const handleThemeChange = onThemeChange ?? internal.setTheme;
  const handleNotificationsChange =
    onNotificationsChange ?? internal.setNotificationsEnabled;
  const handleDefaultSnoozeChange =
    onDefaultSnoozeChange ?? internal.setDefaultSnoozeMinutes;
  const handleAddNote = onAddDefaultNote ?? internal.addDefaultNote;
  const handleRemoveNote = onRemoveDefaultNote ?? internal.removeDefaultNote;

  const [newNoteLabel, setNewNoteLabel] = useState("");
  const resolvedVersion = controlledVersion ?? APP_VERSION;

  const submitNote = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = newNoteLabel.trim();
    if (!trimmed) return;
    handleAddNote(trimmed);
    setNewNoteLabel("");
  };

  return (
    <main className="flex h-full min-h-full w-full max-w-5xl flex-col bg-surface p-8 text-on-surface">
      <header className="mb-6 flex min-h-10 items-center justify-between gap-4">
        <Typography as="h1" variant="title-lg">
          Settings
        </Typography>
      </header>

      <div className="-mx-2 flex-1 space-y-4 overflow-y-auto px-2 py-2">
        <Card.Root variant="outlined" className="p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <Typography as="h2" variant="title-md">
                Appearance
              </Typography>
              <Typography as="p" variant="body-sm" tone="muted">
                Choose light, dark, or system color mode.
              </Typography>
            </div>

            <Tabs.Root
              value={activeSettings.theme}
              onValueChange={(value) =>
                handleThemeChange(value as AppearanceMode)
              }
            >
              <Tabs.List aria-label="Appearance">
                {APPEARANCE_OPTIONS.map((option) => (
                  <Tabs.Tab key={option.value} value={option.value}>
                    <Icon name={option.icon} size="xs" />
                    <span>{option.label}</span>
                  </Tabs.Tab>
                ))}
              </Tabs.List>
            </Tabs.Root>
          </div>
        </Card.Root>

        <Card.Root variant="outlined" className="p-6">
          <div className="flex items-center justify-between gap-4">
            <div className="space-y-1">
              <Typography as="h2" variant="title-md">
                Notification
              </Typography>
              <Typography as="p" variant="body-sm" tone="muted">
                Show system notifications before scheduled alarms and when
                snoozed.
              </Typography>
            </div>

            <Switch.Root
              checked={activeSettings.notificationsEnabled}
              onCheckedChange={handleNotificationsChange}
              aria-label="System notifications"
            >
              <Switch.Thumb />
            </Switch.Root>
          </div>
        </Card.Root>

        <Card.Root variant="outlined" className="p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <Typography as="h2" variant="title-md">
                Default Snooze Time
              </Typography>
              <Typography as="p" variant="body-sm" tone="muted">
                Pre-select snooze duration when creating a new alarm.
              </Typography>
            </div>

            <Select.Root
              items={SNOOZE_ITEMS}
              value={
                activeSettings.defaultSnoozeMinutes === null
                  ? "none"
                  : String(activeSettings.defaultSnoozeMinutes)
              }
              onValueChange={(value) => {
                if (value === null) return;
                handleDefaultSnoozeChange(
                  value === "none" ? null : (Number(value) as SnoozeOption),
                );
              }}
            >
              <Select.Trigger aria-label="Default Snooze Time" />
              <Select.Content>
                <Select.Item value="none">None</Select.Item>
                {SNOOZE_OPTIONS.map((mins) => (
                  <Select.Item key={mins} value={String(mins)}>
                    {mins} min
                  </Select.Item>
                ))}
              </Select.Content>
            </Select.Root>
          </div>
        </Card.Root>

        <Card.Root variant="outlined" className="p-6">
          <div className="space-y-4">
            <div className="space-y-1">
              <Typography as="h2" variant="title-md">
                Default Notes
              </Typography>
              <Typography as="p" variant="body-sm" tone="muted">
                Checklist items added automatically to new alarms.
              </Typography>
            </div>

            <form onSubmit={submitNote} className="flex gap-2">
              <input
                type="text"
                value={newNoteLabel}
                onChange={(event) => setNewNoteLabel(event.target.value)}
                placeholder="Add item"
                aria-label="Checklist item"
                className="min-w-0 flex-1 rounded-2xl border border-outline-variant bg-surface-container px-3.5 py-2.5 text-sm text-on-surface placeholder:text-on-surface-variant/60 focus:border-primary focus:outline-none"
              />
              <Button.Root type="submit" variant="tonal" size="md">
                <Button.Icon name="plus" />
                <Button.Label>Add</Button.Label>
              </Button.Root>
            </form>

            {activeSettings.defaultNotes.length === 0 ? (
              <Typography as="p" variant="body-sm" tone="muted">
                No default checklist items configured.
              </Typography>
            ) : (
              <ul className="space-y-2" aria-label="Default Notes items">
                {activeSettings.defaultNotes.map((note) => (
                  <li
                    key={note.id}
                    className="flex items-center justify-between rounded-xl bg-surface-container px-3.5 py-2"
                  >
                    <Typography variant="body-md">{note.label}</Typography>
                    <Button.Root
                      type="button"
                      variant="text"
                      size="sm"
                      onClick={() => handleRemoveNote(note.id)}
                      aria-label={`Remove ${note.label}`}
                      className="size-8 rounded-full px-0 py-0 text-on-surface-variant hover:bg-surface-high hover:text-error"
                    >
                      <Button.Icon name="trash" size="xs" />
                    </Button.Root>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Card.Root>

        <footer className="flex items-center justify-center pt-2 text-center">
          <Typography variant="body-sm" tone="muted">
            {resolvedVersion}
          </Typography>
        </footer>
      </div>
    </main>
  );
}
