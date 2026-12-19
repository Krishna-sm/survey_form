import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { makeUpdaterState } from "../updater-fixtures";
import { UpdateBanner } from "./update-banner";

function InteractiveBanner() {
  const [status, setStatus] = useState<"ready" | "installing">("ready");
  const [bannerDismissed, setBannerDismissed] = useState(false);

  return (
    <div className="min-h-40 bg-surface text-on-surface">
      <UpdateBanner
        updater={makeUpdaterState({
          status,
          availableVersion: "0.1.2",
          bannerDismissed,
          dismissBanner: () => setBannerDismissed(true),
          installAndRestart: async () => setStatus("installing"),
        })}
      />
      <div className="p-6 text-sm text-on-surface-variant">
        {bannerDismissed
          ? "Banner dismissed — update stays ready in Settings."
          : "Main app content sits cleanly underneath the banner."}
      </div>
    </div>
  );
}

const meta: Meta<typeof UpdateBanner> = {
  title: "Desktop/Updater/Update Banner",
  component: UpdateBanner,
  parameters: { layout: "fullscreen" },
};

export default meta;
type Story = StoryObj<typeof UpdateBanner>;

export const Ready: Story = {
  render: () => <InteractiveBanner />,
};

export const Installing: Story = {
  render: () => (
    <div className="min-h-40 bg-surface text-on-surface">
      <UpdateBanner
        updater={makeUpdaterState({
          status: "installing",
          availableVersion: "0.1.2",
        })}
      />
    </div>
  ),
};
