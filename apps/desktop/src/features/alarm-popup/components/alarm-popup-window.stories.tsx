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

export const EmptyChecklist: Story = {
  render: () => (
    <AlarmPopupWindow
      payload={{
        templateId: "tpl-empty",
        timeLabel: "03:43 PM",
        snoozeMinutes: 10,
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
        todos: [
          { id: "todo-water", label: "Water" },
          { id: "todo-journal", label: "Journal" },
        ],
      }}
    />
  ),
};
