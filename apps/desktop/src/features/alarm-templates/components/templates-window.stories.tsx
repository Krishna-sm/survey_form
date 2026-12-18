import type { Meta, StoryObj } from "@storybook/react-vite";
import { buildSeedAlarmTemplates } from "../../../../scripts/seed-data";
import { TemplatesWindow } from "./templates-window";

const meta: Meta<typeof TemplatesWindow> = {
  title: "Desktop/Alarms/Alarms View",
  component: TemplatesWindow,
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
type Story = StoryObj<typeof TemplatesWindow>;

export const Default: Story = {
  render: () => (
    <TemplatesWindow initialTemplates={buildSeedAlarmTemplates()} />
  ),
};

export const Empty: Story = {
  render: () => <TemplatesWindow initialTemplates={[]} />,
};
