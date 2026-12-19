import {
  Card,
  Icon,
  type IconName,
  LoadingState,
  Select,
  Switch,
  Tabs,
  Typography,
} from "@survey-form/ui";
import { Activity } from "react";
import { ChecklistInputList } from "../../../components/checklist-input-list";
import { PageLayout } from "../../../components/page-layout";
import { APP_VERSION } from "../../../utils/app-metadata";
import { UpdateSettingsCard } from "../../app-updater/components/update-settings-card";
import type { AppUpdaterState } from "../../app-updater/hooks/use-app-updater";
import { useAlarmSettings } from "../hooks/use-alarm-settings";
import {
  type AppearanceMode,
  type AppSettings,
  SNOOZE_LABELS,
  SNOOZE_OPTIONS,
  type SnoozeOption,
} from "../types/alarm-settings";

export interface SettingsWindowProps {
  initialSettings?: AppSettings;
  settings?: AppSettings;
  isLoading?: boolean;
  appVersion?: string;
  onThemeChange?: (mode: AppearanceMode) => void;
  onNotificationsChange?: (enabled: boolean) => void;
  onDefaultSnoozeChange?: (minutes: SnoozeOption | null) => void;
  onAddDefaultNote?: (label: string) => void;
  onRemoveDefaultNote?: (id: string) => void;
  updater?: AppUpdaterState;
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

/** Application settings view for Appearance, Notification, Default Snooze Time, and Default Notes. */
export function SettingsWindow({
  initialSettings,
  settings: controlledSettings,
  isLoading: controlledLoading,
  appVersion: controlledVersion,
  onThemeChange,
  onNotificationsChange,
  onDefaultSnoozeChange,
  onAddDefaultNote,
  onRemoveDefaultNote,
  updater,
}: SettingsWindowProps) {
  const isControlled = controlledSettings !== undefined;
  const internal = useAlarmSettings({
    initialSettings,
    disabled: isControlled,
  });

  const activeSettings = controlledSettings ?? internal.settings;
  const isLoading = controlledLoading ?? internal.isLoading;
  const handleThemeChange = onThemeChange ?? internal.setTheme;
  const handleNotificationsChange =
    onNotificationsChange ?? internal.setNotificationsEnabled;
  const handleDefaultSnoozeChange =
    onDefaultSnoozeChange ?? internal.setDefaultSnoozeMinutes;
  const handleAddNote = onAddDefaultNote ?? internal.addDefaultNote;
  const handleRemoveNote = onRemoveDefaultNote ?? internal.removeDefaultNote;

  const resolvedVersion = controlledVersion ?? APP_VERSION;

  return (
    <PageLayout.Root>
      <PageLayout.Header>
        <PageLayout.Title>Settings</PageLayout.Title>
      </PageLayout.Header>

      <Activity mode={internal.error ? "visible" : "hidden"}>
        <div
          role="alert"
          className="mb-4 rounded-2xl bg-error-container px-4 py-2.5 text-sm text-on-error-container"
        >
          {internal.error}
        </div>
      </Activity>

      {isLoading ? (
        <LoadingState ariaLabel="Loading settings" label="Loading settings" />
      ) : (
        <PageLayout.Content className="space-y-4">
          <Card.Root variant="outlined" className="shrink-0 p-6">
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

          <Card.Root variant="outlined" className="shrink-0 p-6">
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

          <Card.Root variant="outlined" className="shrink-0 p-6">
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
                items={SNOOZE_LABELS}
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

          <Card.Root variant="outlined" className="shrink-0 p-6">
            <div className="space-y-4">
              <div className="space-y-1">
                <Typography as="h2" variant="title-md">
                  Default Notes
                </Typography>
                <Typography as="p" variant="body-sm" tone="muted">
                  Checklist items added automatically to new alarms.
                </Typography>
              </div>

              <ChecklistInputList
                items={activeSettings.defaultNotes}
                onAdd={handleAddNote}
                onRemove={handleRemoveNote}
                listAriaLabel="Default Notes items"
                emptyMessage="No default checklist items configured."
                useForm
                className="space-y-4"
              />
            </div>
          </Card.Root>

          {updater ? (
            <UpdateSettingsCard
              currentVersion={resolvedVersion}
              updater={updater}
            />
          ) : null}

          <footer className="flex shrink-0 items-center justify-center pt-2 text-center">
            <Typography variant="body-sm" tone="muted">
              {resolvedVersion}
            </Typography>
          </footer>
        </PageLayout.Content>
      )}
    </PageLayout.Root>
  );
}
