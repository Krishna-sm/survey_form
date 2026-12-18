import type { Meta, StoryObj } from "@storybook/react-vite";
import { Typography } from "../typography/typography";
import { ICON_NAMES, Icon } from "./icon";

const meta: Meta<typeof Icon> = {
  title: "Design System/Data Display/Icon",
  component: Icon,
  args: {
    name: "alarm",
    size: "lg",
  },
};

export default meta;
type Story = StoryObj<typeof Icon>;

export const Default: Story = {};

export const SingleRegistryGallery: Story = {
  render: () => (
    <div className="grid w-[560px] grid-cols-4 gap-3 rounded-3xl border border-outline-variant bg-surface-low p-6">
      {ICON_NAMES.map((name) => (
        <div
          key={name}
          className="flex flex-col items-center gap-2 rounded-2xl bg-surface-container p-3 text-on-surface transition-colors duration-200 ease-emphasized hover:bg-primary-container hover:text-on-primary-container"
        >
          <Icon name={name} size="lg" />
          <Typography variant="label-sm" tone="muted">
            {name}
          </Typography>
        </div>
      ))}
    </div>
  ),
};
