import type { Meta, StoryObj } from "@storybook/react-vite";
import { Spinner } from "./spinner";

const meta: Meta<typeof Spinner> = {
  title: "Design System/Feedback/Spinner",
  component: Spinner,
};

export default meta;
type Story = StoryObj<typeof Spinner>;

export const Sizes: Story = {
  render: () => (
    <div className="flex items-center gap-6">
      <Spinner size="sm" label="Small loading spinner" />
      <Spinner size="md" label="Medium loading spinner" />
      <Spinner size="lg" label="Large loading spinner" />
    </div>
  ),
};
