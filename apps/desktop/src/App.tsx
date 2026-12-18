import { useState } from "react";
import type { AlarmTemplate } from "@survey-form/types";
import { StatusBadge } from "@survey-form/ui";
import "./App.css";

const SAMPLE_TEMPLATE: AlarmTemplate = {
  id: "tpl-meeting-11am",
  title: "11 AM Meeting Prep",
  description: "Checklist triggered before the 11:00 AM meeting",
  alarmTime: "10:45",
  days: ["MON", "TUE", "WED", "THU", "FRI"],
  isEnabled: true,
  snoozeMinutes: 5,
  createdAt: new Date().toISOString(),
  fields: [
    {
      id: "f1",
      templateId: "tpl-meeting-11am",
      label: "Pitch",
      fieldType: "checkbox",
      isRequired: true,
      sortOrder: 1,
    },
    {
      id: "f2",
      templateId: "tpl-meeting-11am",
      label: "Pen",
      fieldType: "checkbox",
      isRequired: true,
      sortOrder: 2,
    },
    {
      id: "f3",
      templateId: "tpl-meeting-11am",
      label: "Laptop",
      fieldType: "checkbox",
      isRequired: true,
      sortOrder: 3,
    },
    {
      id: "f4",
      templateId: "tpl-meeting-11am",
      label: "Notepad",
      fieldType: "checkbox",
      isRequired: true,
      sortOrder: 4,
    },
  ],
};

function App() {
  const [template, setTemplate] = useState<AlarmTemplate>(SAMPLE_TEMPLATE);

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-6">
      <div className="mx-auto max-w-2xl space-y-6">
        <header className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              Daily Survey Alarms
            </h1>
            <p className="text-sm text-slate-400">
              Local Tauri + SQLite alarm-driven form templates (no login)
            </p>
          </div>
          <StatusBadge status="COMPLETED" />
        </header>

        <section className="rounded-xl border border-slate-800 bg-slate-900 p-5 space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="text-3xl font-semibold tabular-nums text-indigo-400">
                {template.alarmTime}
              </div>
              <h2 className="mt-1 text-lg font-medium">{template.title}</h2>
              <p className="text-sm text-slate-400">{template.description}</p>
            </div>
            <button
              type="button"
              onClick={() =>
                setTemplate((t) => ({ ...t, isEnabled: !t.isEnabled }))
              }
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
                template.isEnabled
                  ? "bg-indigo-600 text-white hover:bg-indigo-500"
                  : "bg-slate-800 text-slate-400 hover:bg-slate-700"
              }`}
            >
              {template.isEnabled ? "Alarm ON" : "Alarm OFF"}
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {template.fields.map((field) => (
              <span
                key={field.id}
                className="rounded-lg border border-slate-700 bg-slate-800/70 px-3 py-1 text-xs text-slate-200"
              >
                ☐ {field.label}
              </span>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}

export default App;
