import "./app.css";
import { loadAlarmPopupPayload } from "./features/alarm-popup/api/alarm-popup-api";
import { AlarmPopupWindow } from "./features/alarm-popup/components/alarm-popup-window";
import { TemplatesWindow } from "./features/alarm-templates/components/templates-window";

/** Pure application router: delegates all UI and business logic to feature modules. */
function App() {
  const params = new URLSearchParams(window.location.search);
  const view = params.get("window");

  if (view === "popup") {
    const payload = loadAlarmPopupPayload(params.get("id"));
    if (payload) {
      return <AlarmPopupWindow payload={payload} />;
    }
  }

  return <TemplatesWindow />;
}

export default App;
