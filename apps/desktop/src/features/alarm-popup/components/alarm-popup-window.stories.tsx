import type { Meta, StoryObj } from "@storybook/react-vite";
import { AlarmPopupWindow } from "./alarm-popup-window";

const meta: Meta<typeof AlarmPopupWindow> = {
  title: "Desktop/Alarms/Alert Window",
  component: AlarmPopupWindow,
  parameters: {
    layout: "fullscreen",
    docs: {
      story: {
        iframeHeight: "480px",
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof AlarmPopupWindow>;

export const Default: Story = {
  render: () => (
    <AlarmPopupWindow
      payload={{
        templateId: "tpl-meeting-11am",
        timeLabel: "10:45 AM",
        snoozeMinutes: 10,
        scheduledFor: "2026-12-19T10:45",
        todos: [
          { id: "todo-pitch", label: "Pitch" },
          { id: "todo-pen", label: "Pen" },
          { id: "todo-laptop", label: "Laptop" },
          { id: "todo-notepad", label: "Notepad" },
        ],
      }}
    />
  ),
};

export const Preview: Story = {
  render: () => (
    <AlarmPopupWindow
      payload={{
        templateId: "tpl-preview-10am",
        timeLabel: "10:00 AM",
        snoozeMinutes: 5,
        todos: [
          { id: "todo-pitch", label: "Pitch" },
          { id: "todo-pen", label: "Pen" },
        ],
        todayStatus: {
          scheduledFor: "2026-12-19T10:00",
          isScheduledToday: true,
          isCompletedToday: false,
        },
      }}
    />
  ),
};

export const PreviewAlreadyCompleted: Story = {
  render: () => (
    <AlarmPopupWindow
      payload={{
        templateId: "tpl-preview-done",
        timeLabel: "10:00 AM",
        snoozeMinutes: 5,
        todos: [],
        todayStatus: {
          scheduledFor: "2026-12-19T10:00",
          isScheduledToday: true,
          isCompletedToday: true,
        },
      }}
    />
  ),
};

export const EmptyChecklist: Story = {
  render: () => (
    <AlarmPopupWindow
      payload={{
        templateId: "tpl-empty",
        timeLabel: "03:43 PM",
        snoozeMinutes: 10,
        scheduledFor: "2026-12-19T15:43",
        todos: [],
      }}
    />
  ),
};

export const NoSnooze: Story = {
  render: () => (
    <AlarmPopupWindow
      payload={{
        templateId: "tpl-no-snooze",
        timeLabel: "08:00 AM",
        snoozeMinutes: null,
        scheduledFor: "2026-12-19T08:00",
        todos: [
          { id: "todo-water", label: "Water" },
          { id: "todo-journal", label: "Journal" },
        ],
      }}
    />
  ),
};
