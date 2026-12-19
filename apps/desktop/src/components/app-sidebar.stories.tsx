import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { type AppSection, AppSidebar } from "./app-sidebar";

const meta: Meta<typeof AppSidebar> = {
  title: "Desktop/Navigation/Sidebar",
  component: AppSidebar,
  parameters: {
    layout: "fullscreen",
    docs: {
      story: {
        iframeHeight: "480px",
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof AppSidebar>;

function SidebarDemo() {
  const [section, setSection] = useState<AppSection>("alarms");
  return (
    <div className="flex h-screen bg-surface text-on-surface">
      <AppSidebar activeSection={section} onSelectSection={setSection} />
      <main className="p-8">
        <p data-testid="active-section">{section}</p>
      </main>
    </div>
  );
}

export const Default: Story = {
  render: () => <SidebarDemo />,
};

export const WithUpdateBadge: Story = {
  render: () => (
    <div className="flex h-screen bg-surface text-on-surface">
      <AppSidebar activeSection="alarms" onSelectSection={() => {}} hasUpdate />
      <main className="p-8">
        <p className="text-sm text-on-surface-variant">
          Indicator dot appears on Settings when an update is available or
          ready.
        </p>
      </main>
    </div>
  ),
};
