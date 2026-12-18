import type { Meta, StoryObj } from "@storybook/react-vite";
import { Typography } from "../typography/typography";
import { Radio } from "./radio";

const meta: Meta<typeof Radio.Group> = {
  title: "Design System/Inputs/Radio",
  component: Radio.Group,
};

export default meta;
type Story = StoryObj<typeof Radio.Group>;

export const SnoozeOptions: Story = {
  render: () => (
    <div className="w-72 space-y-3 rounded-3xl border border-outline-variant bg-surface-low p-5">
      <Typography variant="title-sm">Snooze Duration</Typography>
      <Radio.Group defaultValue="5m" aria-label="Snooze Duration">
        <Radio.Field>
          <Radio.Item value="5m">
            <Radio.Indicator />
          </Radio.Item>
          <Radio.Label>5 minutes before meeting</Radio.Label>
        </Radio.Field>
        <Radio.Field>
          <Radio.Item value="10m">
            <Radio.Indicator />
          </Radio.Item>
          <Radio.Label>10 minutes before meeting</Radio.Label>
        </Radio.Field>
        <Radio.Field>
          <Radio.Item value="15m">
            <Radio.Indicator />
          </Radio.Item>
          <Radio.Label>15 minutes before meeting</Radio.Label>
        </Radio.Field>
      </Radio.Group>
    </div>
  ),
};
