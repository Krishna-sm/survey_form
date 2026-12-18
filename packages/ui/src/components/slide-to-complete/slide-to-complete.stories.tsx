import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  SlideToComplete,
  type SlideToCompleteProps,
} from "./slide-to-complete";

const meta: Meta<SlideToCompleteProps> = {
  title: "Design System/Actions/Slide To Complete",
  component: SlideToComplete,
  args: {
    label: "Complete",
    onComplete: () => {},
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args: SlideToCompleteProps) => (
    <div className="w-80 rounded-3xl border border-outline-variant bg-surface-low p-6">
      <SlideToComplete {...args} />
    </div>
  ),
};
