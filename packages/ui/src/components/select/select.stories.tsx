import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Select } from "./select";

const meta: Meta<typeof Select.Root> = {
  title: "Design System/Inputs/Select",
  component: Select.Root,
  parameters: {
    docs: {
      story: {
        iframeHeight: "280px",
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof Select.Root>;

const SNOOZE_ITEMS = {
  none: "None",
  "5": "5 min",
  "10": "10 min",
  "15": "15 min",
};

function InteractiveSelect() {
  const [value, setValue] = useState("none");
  return (
    <Select.Root
      items={SNOOZE_ITEMS}
      value={value}
      onValueChange={(next) => {
        if (next) setValue(next);
      }}
    >
      <Select.Trigger aria-label="Default Snooze Time" />
      <Select.Content>
        <Select.Item value="none">None</Select.Item>
        <Select.Item value="5">5 min</Select.Item>
        <Select.Item value="10">10 min</Select.Item>
        <Select.Item value="15">15 min</Select.Item>
      </Select.Content>
    </Select.Root>
  );
}

export const Default: Story = {
  render: () => <InteractiveSelect />,
};
