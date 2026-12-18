import type { Meta, StoryObj } from "@storybook/react-vite";
import { DEFAULT_ALARM_TEMPLATES } from "../types/alarm-template";
import { TemplatesWindow } from "./templates-window";

const meta: Meta<typeof TemplatesWindow> = {
  title: "Desktop/AlarmTemplates/TemplatesWindow",
  component: TemplatesWindow,
  parameters: {
    layout: "fullscreen",
  },
};

export default meta;
type Story = StoryObj<typeof TemplatesWindow>;

export const Default: Story = {
  render: () => <TemplatesWindow initialTemplates={DEFAULT_ALARM_TEMPLATES} />,
};

export const Empty: Story = {
  render: () => <TemplatesWindow initialTemplates={[]} />,
};
