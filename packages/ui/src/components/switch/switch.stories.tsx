import type { Meta, StoryObj } from "@storybook/react-vite";
import { Typography } from "../typography/typography";
import { Switch } from "./switch";

const meta: Meta<typeof Switch.Root> = {
  title: "Design System/Inputs/Switch",
  component: Switch.Root,
};

export default meta;
type Story = StoryObj<typeof Switch.Root>;

export const States: Story = {
  render: () => (
    <div className="flex w-72 flex-col gap-4 rounded-3xl border border-outline-variant bg-surface-low p-5">
      <div className="flex items-center justify-between">
        <Typography variant="title-md">10:45 AM</Typography>
        <Switch.Root defaultChecked aria-label="10:45 AM">
          <Switch.Thumb />
        </Switch.Root>
      </div>
      <div className="flex items-center justify-between">
        <Typography variant="title-md" tone="muted">
          08:30 AM
        </Typography>
        <Switch.Root aria-label="08:30 AM">
          <Switch.Thumb />
        </Switch.Root>
      </div>
    </div>
  ),
};
