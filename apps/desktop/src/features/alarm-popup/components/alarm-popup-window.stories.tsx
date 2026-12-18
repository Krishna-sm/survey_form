import type { Meta, StoryObj } from "@storybook/react-vite";
import { AlarmPopupWindow } from "./alarm-popup-window";

const meta: Meta<typeof AlarmPopupWindow> = {
  title: "Desktop/AlarmPopup/AlarmPopupWindow",
  component: AlarmPopupWindow,
  parameters: {
    layout: "fullscreen",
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

export const EmptyTodos: Story = {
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
