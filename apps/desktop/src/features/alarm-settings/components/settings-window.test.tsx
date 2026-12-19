import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { APP_VERSION } from "../../../utils/app-metadata";
import { makeUpdaterState } from "../../app-updater/updater-fixtures";
import { SettingsWindow } from "./settings-window";

describe("SettingsWindow", () => {
  it("renders all four setting sections and updates values interactively", async () => {
    const user = userEvent.setup();

    render(
      <SettingsWindow
        initialSettings={{
          theme: "light",
          notificationsEnabled: true,
          defaultSnoozeMinutes: null,
          defaultNotes: [],
        }}
      />,
    );

    expect(
      screen.getByRole("heading", { name: "Settings" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Appearance" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Notification" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Default Snooze Time" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Default Notes" }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: "Dark" }));
    expect(document.documentElement).toHaveAttribute("data-theme", "dark");
    expect(screen.getByRole("tab", { name: "Dark" })).toHaveAttribute(
      "aria-selected",
      "true",
    );

    const notificationSwitch = screen.getByRole("switch", {
      name: "System notifications",
    });
    expect(notificationSwitch).toBeChecked();
    await user.click(notificationSwitch);
    expect(notificationSwitch).not.toBeChecked();

    const snoozeTrigger = screen.getByRole("combobox", {
      name: "Default Snooze Time",
    });
    expect(snoozeTrigger).toHaveTextContent("None");
    snoozeTrigger.focus();
    await user.click(snoozeTrigger);
    await user.click(await screen.findByRole("option", { name: "10 min" }));
    expect(snoozeTrigger).toHaveTextContent("10 min");

    const noteInput = screen.getByLabelText("Checklist item");
    await user.type(noteInput, "Notebook");
    await user.click(screen.getByRole("button", { name: "Add" }));
    expect(screen.getByText("Notebook")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Remove Notebook" }));
    expect(screen.queryByText("Notebook")).not.toBeInTheDocument();

    expect(screen.getByText(APP_VERSION)).toBeInTheDocument();
  });

  it("renders Updates card with installer illustration when updater state is provided", () => {
    render(
      <SettingsWindow
        initialSettings={{
          theme: "light",
          notificationsEnabled: true,
          defaultSnoozeMinutes: null,
          defaultNotes: [],
        }}
        updater={makeUpdaterState({
          status: "ready",
          availableVersion: "0.1.2",
        })}
      />,
    );

    expect(
      screen.getByRole("heading", { name: "Updates" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("img", {
        name: "Installer ready to update illustration",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Restart to update" }),
    ).toBeInTheDocument();
  });
});
