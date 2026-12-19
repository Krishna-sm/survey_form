import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import type { AppUpdaterState } from "../hooks/use-app-updater";
import { makeUpdaterState } from "../updater-fixtures";
import { UpdateSettingsCard } from "./update-settings-card";

function InteractiveUpdateCard({
  initial,
}: {
  initial: Partial<AppUpdaterState>;
}) {
  const [autoDownload, setAutoDownload] = useState(
    initial.autoDownload ?? true,
  );
  return (
    <div className="max-w-2xl p-6">
      <UpdateSettingsCard
        currentVersion="v0.1.1"
        updater={makeUpdaterState({
          ...initial,
          autoDownload,
          setAutoDownload,
        })}
      />
    </div>
  );
}

const meta: Meta<typeof UpdateSettingsCard> = {
  title: "Desktop/Updater/Update Settings Card",
  component: UpdateSettingsCard,
  parameters: { layout: "fullscreen" },
};

export default meta;
type Story = StoryObj<typeof UpdateSettingsCard>;

export const Idle: Story = {
  render: () => <InteractiveUpdateCard initial={{ status: "idle" }} />,
};

export const Checking: Story = {
  render: () => <InteractiveUpdateCard initial={{ status: "checking" }} />,
};

export const Available: Story = {
  render: () => (
    <InteractiveUpdateCard
      initial={{
        status: "available",
        availableVersion: "0.1.2",
        autoDownload: false,
      }}
    />
  ),
};

export const Downloading: Story = {
  render: () => (
    <InteractiveUpdateCard
      initial={{
        status: "downloading",
        availableVersion: "0.1.2",
        progress: 64,
      }}
    />
  ),
};

export const ReadyToInstall: Story = {
  render: () => (
    <InteractiveUpdateCard
      initial={{ status: "ready", availableVersion: "0.1.2" }}
    />
  ),
};

export const Installing: Story = {
  render: () => (
    <InteractiveUpdateCard
      initial={{ status: "installing", availableVersion: "0.1.2" }}
    />
  ),
};

export const UpToDate: Story = {
  render: () => <InteractiveUpdateCard initial={{ status: "up-to-date" }} />,
};

export const ErrorState: Story = {
  render: () => (
    <InteractiveUpdateCard
      initial={{
        status: "error",
        error: "Unable to reach update server. Check your connection.",
      }}
    />
  ),
};

const GALLERY_STATES: Partial<AppUpdaterState>[] = [
  { status: "idle" },
  { status: "available", availableVersion: "0.1.2", autoDownload: false },
  { status: "downloading", availableVersion: "0.1.2", progress: 42 },
  { status: "ready", availableVersion: "0.1.2" },
  { status: "up-to-date" },
  { status: "error", error: "Signature verification failed." },
];

export const AllInstallerStates: Story = {
  render: () => (
    <div className="grid max-w-4xl grid-cols-1 gap-4 p-6">
      {GALLERY_STATES.map((state) => (
        <UpdateSettingsCard
          key={state.status}
          currentVersion="v0.1.1"
          updater={makeUpdaterState(state)}
        />
      ))}
    </div>
  ),
};
