import type { Meta, StoryObj } from "@storybook/react-vite";
import { Progress } from "./progress";

const meta: Meta<typeof Progress.Root> = {
  title: "Design System/Feedback/Progress",
  component: Progress.Root,
};

export default meta;
type Story = StoryObj<typeof Progress.Root>;

export const InProgress: Story = {
  render: () => (
    <div className="w-80">
      <Progress.Root value={64}>
        <div className="flex items-center justify-between">
          <Progress.Label>Installing Daily Survey...</Progress.Label>
          <Progress.Value />
        </div>
        <Progress.Track>
          <Progress.Indicator />
        </Progress.Track>
      </Progress.Root>
    </div>
  ),
};

export const Complete: Story = {
  render: () => (
    <div className="w-80">
      <Progress.Root value={100}>
        <div className="flex items-center justify-between">
          <Progress.Label>Installation complete</Progress.Label>
          <Progress.Value />
        </div>
        <Progress.Track>
          <Progress.Indicator />
        </Progress.Track>
      </Progress.Root>
    </div>
  ),
};
