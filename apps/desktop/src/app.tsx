import "./app.css";
import { Activity, useState } from "react";
import { type AppSection, AppSidebar } from "./components/app-sidebar";
import { HistoryWindow } from "./features/alarm-history/components/history-window";
import { AlarmPopupRoute } from "./features/alarm-popup/components/alarm-popup-route";
import { SettingsWindow } from "./features/alarm-settings/components/settings-window";
import { useAlarmSettings } from "./features/alarm-settings/hooks/use-alarm-settings";
import { TemplatesWindow } from "./features/alarm-templates/components/templates-window";
import { UpdateBanner } from "./features/app-updater/components/update-banner";
import { useAppUpdater } from "./features/app-updater/hooks/use-app-updater";
import { DailyLogsWindow } from "./features/daily-logs/components/daily-logs-window";

/** Pure application shell: keeps visited sections mounted via React Activity to avoid navigation flicker. */
function App() {
  const params = new URLSearchParams(window.location.search);
  const view = params.get("window");
  const [section, setSection] = useState<AppSection>("alarms");
  const [visitedSections, setVisitedSections] = useState<
    ReadonlySet<AppSection>
  >(() => new Set(["alarms"]));
  const {
    settings,
    isLoading: isSettingsLoading,
    setTheme,
    setNotificationsEnabled,
    setDefaultSnoozeMinutes,
    addDefaultNote,
    removeDefaultNote,
  } = useAlarmSettings();
  const updater = useAppUpdater({ disabled: view === "popup" });
  const hasUpdate =
    updater.status === "available" || updater.status === "ready";

  if (view === "popup") {
    return (
      <AlarmPopupRoute
        templateId={params.get("id")}
        scheduledFor={params.get("scheduledFor")}
      />
    );
  }

  const handleSelectSection = (next: AppSection) => {
    setSection(next);
    setVisitedSections((prev) => {
      if (prev.has(next)) return prev;
      const updated = new Set(prev);
      updated.add(next);
      return updated;
    });
  };

  return (
    <div className="flex h-screen min-w-200 overflow-hidden bg-surface text-on-surface">
      <AppSidebar
        activeSection={section}
        onSelectSection={handleSelectSection}
        hasUpdate={hasUpdate}
      />
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <UpdateBanner updater={updater} />
        <Activity mode={section === "alarms" ? "visible" : "hidden"}>
          <TemplatesWindow
            defaultSnoozeMinutes={settings.defaultSnoozeMinutes}
            defaultNotes={settings.defaultNotes}
          />
        </Activity>

        {visitedSections.has("logs") ? (
          <Activity mode={section === "logs" ? "visible" : "hidden"}>
            <DailyLogsWindow />
          </Activity>
        ) : null}

        {visitedSections.has("history") ? (
          <Activity mode={section === "history" ? "visible" : "hidden"}>
            <HistoryWindow />
          </Activity>
        ) : null}

        {visitedSections.has("settings") ? (
          <Activity mode={section === "settings" ? "visible" : "hidden"}>
            <SettingsWindow
              settings={settings}
              isLoading={isSettingsLoading}
              onThemeChange={setTheme}
              onNotificationsChange={setNotificationsEnabled}
              onDefaultSnoozeChange={setDefaultSnoozeMinutes}
              onAddDefaultNote={addDefaultNote}
              onRemoveDefaultNote={removeDefaultNote}
              updater={updater}
            />
          </Activity>
        ) : null}
      </div>
    </div>
  );
}

export default App;
