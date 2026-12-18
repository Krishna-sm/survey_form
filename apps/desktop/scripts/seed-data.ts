import type { AlarmTemplateItem } from "../src/features/alarm-templates/types/alarm-template";
import { createId } from "../src/utils/id";

/** Explicit seed templates used by scripts/seed.ts and Storybook stories (never app defaults). */
export function buildSeedAlarmTemplates(): AlarmTemplateItem[] {
  return [
    {
      id: createId(),
      alarmTime: "10:45",
      snoozeMinutes: 10,
      isEnabled: true,
      todos: [
        { id: createId(), label: "Pitch" },
        { id: createId(), label: "Pen" },
        { id: createId(), label: "Laptop" },
        { id: createId(), label: "Notepad" },
      ],
    },
    {
      id: createId(),
      alarmTime: "09:30",
      snoozeMinutes: 10,
      isEnabled: false,
      todos: [
        { id: createId(), label: "Sprint notes" },
        { id: createId(), label: "Headset" },
      ],
    },
  ];
}
