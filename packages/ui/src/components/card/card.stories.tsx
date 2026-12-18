import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "../button/button";
import { Checkbox } from "../checkbox/checkbox";
import { Icon } from "../icon/icon";
import { Typography } from "../typography/typography";
import { Card } from "./card";

const meta: Meta<typeof Card.Root> = {
  title: "Design System/Surfaces/Card",
  component: Card.Root,
};

export default meta;
type Story = StoryObj<typeof Card.Root>;

export const Variants: Story = {
  render: () => (
    <div className="grid w-[720px] grid-cols-3 gap-4">
      {(["elevated", "filled", "outlined"] as const).map((variant) => (
        <Card.Root key={variant} variant={variant} interactive>
          <Card.Header>
            <Card.Title>{variant}</Card.Title>
            <Card.Description>Material 3 surface</Card.Description>
          </Card.Header>
          <Card.Content>
            <Typography variant="body-sm">
              Hover or press to preview state layer.
            </Typography>
          </Card.Content>
        </Card.Root>
      ))}
    </div>
  ),
};

export const MeetingAlarmStoryCard: Story = {
  render: () => (
    <Card.Root variant="elevated" className="w-[380px]">
      <Card.Header>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-primary">
            <Icon name="alarm" size="md" />
            <Typography variant="label-lg" tone="primary">
              10:45 AM • Mon–Fri
            </Typography>
          </div>
          <Icon name="bell" size="sm" className="text-primary" />
        </div>
        <Card.Title>11 AM Meeting Prep</Card.Title>
        <Card.Description>
          Confirm items before heading into the meeting
        </Card.Description>
      </Card.Header>
      <Card.Content className="space-y-2.5">
        {["Pitch", "Pen", "Laptop", "Notepad"].map((item) => (
          <Checkbox.Field
            key={item}
            className="w-full rounded-xl px-2 py-1 hover:bg-surface-high/60"
          >
            <Checkbox.Root
              defaultChecked={item === "Pitch" || item === "Laptop"}
            >
              <Checkbox.Indicator />
            </Checkbox.Root>
            <Checkbox.Label>{item}</Checkbox.Label>
          </Checkbox.Field>
        ))}
      </Card.Content>
      <Card.Footer>
        <Button.Root variant="text" size="sm">
          <Button.Label>Snooze 5m</Button.Label>
        </Button.Root>
        <Button.Root variant="filled" size="sm">
          <Button.Icon name="check" />
          <Button.Label>Record</Button.Label>
        </Button.Root>
      </Card.Footer>
    </Card.Root>
  ),
};
