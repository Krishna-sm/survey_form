import "./app.css";
import { AlarmPopupRoute } from "./features/alarm-popup/components/alarm-popup-route";
import { TemplatesWindow } from "./features/alarm-templates/components/templates-window";

/** Pure application router: delegates all UI and business logic to feature modules. */
function App() {
  const params = new URLSearchParams(window.location.search);
  const view = params.get("window");

  if (view === "popup") {
    return (
      <AlarmPopupRoute
        templateId={params.get("id")}
        scheduledFor={params.get("scheduledFor")}
      />
    );
  }

  return <TemplatesWindow />;
}

export default App;
