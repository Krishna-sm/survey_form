import type { Meta, StoryObj } from "@storybook/react-vite";
import { getTodayDateIso } from "@survey-form/lib/date";
import type { DailyLog } from "../types/daily-logs";
import { DailyLogsWindow } from "./daily-logs-window";

const TODAY = getTodayDateIso();

const POPULATED_LOG: DailyLog = {
  logDate: TODAY,
  items: [
    { id: "i1", label: "Fixed duplicate alarm alert on wake", isDone: true },
    {
      id: "i2",
      label: "Added Diesel chrono daily_logs migration",
      isDone: true,
    },
    { id: "i3", label: "Review PR #38 feedback", isDone: false },
  ],
  summary:
    "Shipped the Daily Logs view with a horizontal scrollable calendar strip, inline empty state, and keyup auto-save.",
  createdAt: "2026-12-23T06:15:00.000Z",
  updatedAt: "2026-12-23T07:45:00.000Z",
};

const meta: Meta<typeof DailyLogsWindow> = {
  title: "Desktop/Daily Logs/Daily Logs View",
  component: DailyLogsWindow,
  parameters: {
    layout: "fullscreen",
    docs: {
      story: {
        iframeHeight: "540px",
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof DailyLogsWindow>;

export const Populated: Story = {
  render: () => <DailyLogsWindow logDate={TODAY} initialLog={POPULATED_LOG} />,
};

export const Empty: Story = {
  render: () => <DailyLogsWindow logDate={TODAY} initialLog={null} />,
};
