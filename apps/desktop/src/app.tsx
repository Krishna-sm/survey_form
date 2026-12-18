import "./app.css";
import { useState } from "react";
import { type AppSection, AppSidebar } from "./components/app-sidebar";
import { HistoryWindow } from "./features/alarm-history/components/history-window";
import { AlarmPopupRoute } from "./features/alarm-popup/components/alarm-popup-route";
import { SettingsWindow } from "./features/alarm-settings/components/settings-window";
import { useAlarmSettings } from "./features/alarm-settings/hooks/use-alarm-settings";
import { TemplatesWindow } from "./features/alarm-templates/components/templates-window";

/** Pure application router: delegates all UI and business logic to feature modules. */
function App() {
  const params = new URLSearchParams(window.location.search);
  const view = params.get("window");
  const [section, setSection] = useState<AppSection>("alarms");
  const {
    settings,
    setTheme,
    setNotificationsEnabled,
    setDefaultSnoozeMinutes,
    addDefaultNote,
    removeDefaultNote,
  } = useAlarmSettings();

  if (view === "popup") {
    return (
      <AlarmPopupRoute
        templateId={params.get("id")}
        scheduledFor={params.get("scheduledFor")}
      />
    );
  }

  return (
    <div className="flex h-screen min-w-[800px] overflow-hidden bg-surface text-on-surface">
      <AppSidebar activeSection={section} onSelectSection={setSection} />
      <div className="min-w-0 flex-1 overflow-y-auto">
        {section === "alarms" ? (
          <TemplatesWindow
            defaultSnoozeMinutes={settings.defaultSnoozeMinutes}
            defaultNotes={settings.defaultNotes}
          />
        ) : section === "history" ? (
          <HistoryWindow />
        ) : (
          <SettingsWindow
            settings={settings}
            onThemeChange={setTheme}
            onNotificationsChange={setNotificationsEnabled}
            onDefaultSnoozeChange={setDefaultSnoozeMinutes}
            onAddDefaultNote={addDefaultNote}
            onRemoveDefaultNote={removeDefaultNote}
          />
        )}
      </div>
    </div>
  );
}

export default App;
