import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Icon } from "../icon/icon";
import { Tabs } from "./tabs";

const meta: Meta<typeof Tabs.Root> = {
  title: "Design System/Navigation/Tabs",
  component: Tabs.Root,
};

export default meta;
type Story = StoryObj<typeof Tabs.Root>;

function InteractiveTabs() {
  const [mode, setMode] = useState("system");
  return (
    <Tabs.Root value={mode} onValueChange={(value) => setMode(String(value))}>
      <Tabs.List aria-label="Appearance">
        <Tabs.Tab value="system">
          <Icon name="laptop" size="xs" />
          System
        </Tabs.Tab>
        <Tabs.Tab value="light">
          <Icon name="sun" size="xs" />
          Light
        </Tabs.Tab>
        <Tabs.Tab value="dark">
          <Icon name="moon" size="xs" />
          Dark
        </Tabs.Tab>
      </Tabs.List>
    </Tabs.Root>
  );
}

export const Default: Story = {
  render: () => <InteractiveTabs />,
};
