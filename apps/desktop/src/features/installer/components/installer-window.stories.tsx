import type { Meta, StoryObj } from "@storybook/react-vite";
import { InstallerWindow } from "./installer-window";

const meta: Meta<typeof InstallerWindow> = {
  title: "Desktop/Setup/Installer",
  component: InstallerWindow,
  parameters: {
    layout: "fullscreen",
    docs: {
      story: {
        iframeHeight: "560px",
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof InstallerWindow>;

export const TermsStep: Story = {
  render: () => <InstallerWindow initialStep="terms" />,
};

export const LocationStep: Story = {
  render: () => (
    <InstallerWindow
      initialStep="location"
      initialTermsAccepted
      initialLocation="/Applications/Daily Survey.app"
    />
  ),
};

export const InstallingProgress: Story = {
  render: () => (
    <InstallerWindow
      controlledFixtures
      initialStep="installing"
      initialTermsAccepted
      initialProgress={{
        percent: 62,
        statusLabel: "Configuring install location...",
        detail: "/Applications/Daily Survey.app",
      }}
    />
  ),
};

export const Completed: Story = {
  render: () => (
    <InstallerWindow
      controlledFixtures
      initialStep="complete"
      initialTermsAccepted
      initialLocation="/Applications/Daily Survey.app"
    />
  ),
};

export const InstallError: Story = {
  render: () => (
    <InstallerWindow
      controlledFixtures
      initialStep="error"
      initialTermsAccepted
      initialError="Folder is not writable. Choose another location."
    />
  ),
};
