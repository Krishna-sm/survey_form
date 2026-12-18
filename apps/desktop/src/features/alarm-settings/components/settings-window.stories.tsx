import type { Meta, StoryObj } from "@storybook/react-vite";
import { SettingsWindow } from "./settings-window";

const meta: Meta<typeof SettingsWindow> = {
  title: "Desktop/Settings/Settings View",
  component: SettingsWindow,
  parameters: {
    layout: "fullscreen",
    docs: {
      story: {
        iframeHeight: "560px",
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof SettingsWindow>;

export const Default: Story = {
  render: () => (
    <SettingsWindow
      initialSettings={{
        theme: "system",
        notificationsEnabled: true,
        defaultSnoozeMinutes: null,
        defaultNotes: [],
      }}
    />
  ),
};

export const DarkWithDefaults: Story = {
  render: () => (
    <SettingsWindow
      initialSettings={{
        theme: "dark",
        notificationsEnabled: false,
        defaultSnoozeMinutes: 10,
        defaultNotes: [
          { id: "note-1", label: "Notebook" },
          { id: "note-2", label: "Headset" },
        ],
      }}
    />
  ),
};
