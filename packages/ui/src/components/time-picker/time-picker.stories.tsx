import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Typography } from "../typography/typography";
import { TimePicker } from "./time-picker";

const meta: Meta<typeof TimePicker.Root> = {
  title: "Design System/Inputs/Time Picker",
  component: TimePicker.Root,
};

export default meta;
type Story = StoryObj<typeof TimePicker.Root>;

export const Popover: Story = {
  render: () => {
    const [time, setTime] = useState("10:45");
    return (
      <div className="w-72 space-y-3 rounded-3xl border border-outline-variant bg-surface-low p-6">
        <Typography variant="label-md" tone="muted">
          Alarm Time (24h: {time})
        </Typography>
        <TimePicker.Root value={time} onValueChange={setTime}>
          <TimePicker.Trigger />
          <TimePicker.Popover />
        </TimePicker.Root>
      </div>
    );
  },
};

export const InlineDial: Story = {
  render: () => {
    const [time, setTime] = useState("10:45");
    return (
      <div className="w-[300px] space-y-5 rounded-3xl border border-outline-variant bg-surface p-5 shadow-level-2">
        <TimePicker.Root value={time} onValueChange={setTime}>
          <TimePicker.Header />
          <TimePicker.Dial />
        </TimePicker.Root>
      </div>
    );
  },
};
