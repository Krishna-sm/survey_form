import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { makeUpdaterState } from "../updater-fixtures";
import { UpdateSettingsCard } from "./update-settings-card";

describe("UpdateSettingsCard", () => {
  it("renders installer illustration and triggers manual update check", async () => {
    const user = userEvent.setup();
    const updater = makeUpdaterState({
      status: "idle",
      setAutoDownload: vi.fn(),
      checkForUpdates: vi.fn(async () => {}),
    });

    render(<UpdateSettingsCard currentVersion="v0.1.1" updater={updater} />);

    expect(
      screen.getByRole("heading", { name: "Updates" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("img", { name: "App installer illustration" }),
    ).toBeInTheDocument();
    expect(screen.getByText("v0.1.1")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Check for updates" }));
    expect(updater.checkForUpdates).toHaveBeenCalledWith(true);

    const toggle = screen.getByRole("switch", {
      name: "Auto-download updates in background",
    });
    expect(toggle).toBeChecked();
    await user.click(toggle);
    expect(updater.setAutoDownload).toHaveBeenCalledWith(false);
  });

  it("shows download action when an update is available for manual download", async () => {
    const user = userEvent.setup();
    const updater = makeUpdaterState({
      status: "available",
      availableVersion: "0.1.2",
      autoDownload: false,
      downloadUpdate: vi.fn(async () => {}),
    });

    render(<UpdateSettingsCard currentVersion="v0.1.1" updater={updater} />);

    expect(screen.getByText("Available")).toBeInTheDocument();
    expect(
      screen.getByText("Update v0.1.2 is available to download."),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Download v0.1.2" }));
    expect(updater.downloadUpdate).toHaveBeenCalledTimes(1);
  });

  it("renders progress bar and downloading illustration while fetching update", () => {
    const updater = makeUpdaterState({
      status: "downloading",
      availableVersion: "0.1.2",
      progress: 64,
    });

    render(<UpdateSettingsCard currentVersion="v0.1.1" updater={updater} />);

    expect(
      screen.getByRole("img", {
        name: "Downloading installer update illustration",
      }),
    ).toBeInTheDocument();
    const progressbar = screen.getByRole("progressbar", {
      name: "Downloading update",
    });
    expect(progressbar).toBeInTheDocument();
    expect(progressbar).toHaveAttribute("aria-valuenow", "64");
    expect(
      screen.getByRole("button", { name: "Downloading..." }),
    ).toBeDisabled();
  });

  it("renders ready badge and restart action when download completes", async () => {
    const user = userEvent.setup();
    const updater = makeUpdaterState({
      status: "ready",
      availableVersion: "0.1.2",
      installAndRestart: vi.fn(async () => {}),
    });

    render(<UpdateSettingsCard currentVersion="v0.1.1" updater={updater} />);

    expect(
      screen.getByRole("img", {
        name: "Installer ready to update illustration",
      }),
    ).toBeInTheDocument();
    expect(screen.getByText("Ready")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Restart to update" }));
    expect(updater.installAndRestart).toHaveBeenCalledTimes(1);
  });

  it("displays up-to-date and error states with matching illustrations", () => {
    const { rerender } = render(
      <UpdateSettingsCard
        currentVersion="v0.1.1"
        updater={makeUpdaterState({ status: "up-to-date" })}
      />,
    );

    expect(screen.getByText("Up to date")).toBeInTheDocument();
    expect(
      screen.getByRole("img", { name: "App up to date illustration" }),
    ).toBeInTheDocument();

    rerender(
      <UpdateSettingsCard
        currentVersion="v0.1.1"
        updater={makeUpdaterState({
          status: "error",
          error: "Network unavailable",
        })}
      />,
    );

    expect(screen.getByText("Error")).toBeInTheDocument();
    expect(screen.getByText("Network unavailable")).toBeInTheDocument();
    expect(
      screen.getByRole("img", { name: "Update check error illustration" }),
    ).toBeInTheDocument();
  });
});
