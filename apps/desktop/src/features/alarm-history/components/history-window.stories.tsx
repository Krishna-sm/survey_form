import type { Meta, StoryObj } from "@storybook/react-vite";
import type { HistoryEntry } from "../types/alarm-history";
import { HistoryWindow } from "./history-window";

const STORY_ENTRIES: HistoryEntry[] = [
  {
    id: "resp-1",
    templateId: "tpl-meeting-11am",
    alarmTime: "10:45",
    scheduledFor: "2026-12-18T10:45",
    checkedItems: [
      { id: "t1", label: "Pitch" },
      { id: "t2", label: "Pen" },
      { id: "t3", label: "Laptop" },
    ],
    checklistItems: [
      { id: "t1", label: "Pitch" },
      { id: "t2", label: "Pen" },
      { id: "t3", label: "Laptop" },
      { id: "t4", label: "Notepad" },
    ],
    status: "completed",
    completedAt: "2026-12-18T10:47:00",
    note: "Brought backup charger\nDeck updated before the call.",
  },
  {
    id: "resp-2",
    templateId: "tpl-standup",
    alarmTime: "09:30",
    scheduledFor: "2026-12-17T09:30",
    checkedItems: [{ id: "t5", label: "Sprint notes" }],
    checklistItems: [
      { id: "t5", label: "Sprint notes" },
      { id: "t6", label: "Headset" },
    ],
    status: "completed",
    completedAt: "2026-12-17T09:32:00",
  },
];

const meta: Meta<typeof HistoryWindow> = {
  title: "Desktop/History/History View",
  component: HistoryWindow,
  parameters: {
    layout: "fullscreen",
    docs: {
      story: {
        iframeHeight: "520px",
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof HistoryWindow>;

export const Default: Story = {
  render: () => <HistoryWindow initialEntries={STORY_ENTRIES} />,
};

export const Empty: Story = {
  render: () => <HistoryWindow initialEntries={[]} />,
};
