import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "../button/button";
import { Tooltip } from "./tooltip";

const meta: Meta<typeof Tooltip.Root> = {
  title: "Design System/Overlays/Tooltip",
  component: Tooltip.Root,
};

export default meta;
type Story = StoryObj<typeof Tooltip.Root>;

export const Default: Story = {
  render: () => (
    <Tooltip.Provider delay={100}>
      <div className="p-10">
        <Tooltip.Root>
          <Tooltip.Trigger
            render={
              <Button.Root variant="outlined">
                <Button.Icon name="info" />
                <Button.Label>Meeting Reminder</Button.Label>
              </Button.Root>
            }
          />
          <Tooltip.Content side="top">
            Pops up Pitch, Pen, Laptop, Notepad at 10:45 AM
          </Tooltip.Content>
        </Tooltip.Root>
      </div>
    </Tooltip.Provider>
  ),
};
