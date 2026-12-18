import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button, type ButtonRootProps, type ButtonVariant } from "./button";

const VARIANTS: ButtonVariant[] = [
  "filled",
  "tonal",
  "elevated",
  "outlined",
  "text",
  "destructive-ghost",
];

const meta: Meta<ButtonRootProps> = {
  title: "Design System/Inputs/Button",
  component: Button.Root,
  args: {
    variant: "filled",
    size: "md",
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args: ButtonRootProps) => (
    <Button.Root {...args}>
      <Button.Icon name="alarm" />
      <Button.Label>Set 10:45 AM Alarm</Button.Label>
    </Button.Root>
  ),
};

export const AllVariants: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-3 rounded-3xl border border-outline-variant bg-surface-low p-6">
      {VARIANTS.map((variant) => (
        <Button.Root key={variant} variant={variant}>
          <Button.Icon name="sparkles" />
          <Button.Label>{variant}</Button.Label>
        </Button.Root>
      ))}
      <Button.Root variant="filled" disabled>
        <Button.Label>disabled</Button.Label>
      </Button.Root>
    </div>
  ),
};
