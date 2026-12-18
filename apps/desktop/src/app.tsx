import "./app.css";
import { useState } from "react";
import { type AppSection, AppSidebar } from "./components/app-sidebar";
import { HistoryWindow } from "./features/alarm-history/components/history-window";
import { AlarmPopupRoute } from "./features/alarm-popup/components/alarm-popup-route";
import { TemplatesWindow } from "./features/alarm-templates/components/templates-window";

/** Pure application router: delegates all UI and business logic to feature modules. */
function App() {
  const params = new URLSearchParams(window.location.search);
  const view = params.get("window");
  const [section, setSection] = useState<AppSection>("alarms");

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
        {section === "alarms" ? <TemplatesWindow /> : <HistoryWindow />}
      </div>
    </div>
  );
}

export default App;
