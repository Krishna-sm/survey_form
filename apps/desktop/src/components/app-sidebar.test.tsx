import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { AppSidebar } from "./app-sidebar";

describe("AppSidebar", () => {
  it("collapses to icon-only mode on toggle and restores expanded labels", async () => {
    const user = userEvent.setup();
    const onSelectSection = vi.fn();

    render(
      <AppSidebar activeSection="alarms" onSelectSection={onSelectSection} />,
    );

    expect(screen.getByText("Daily Survey")).toBeInTheDocument();
    const collapseButton = screen.getByRole("button", {
      name: "Collapse sidebar",
    });
    expect(collapseButton.querySelector("img")).not.toBeNull();

    await user.click(collapseButton);

    expect(screen.getByText("Daily Survey")).not.toBeVisible();
    expect(screen.getByText("Alarms")).not.toBeVisible();
    expect(screen.getByText("Daily Logs")).not.toBeVisible();
    expect(screen.getByText("History")).not.toBeVisible();

    const collapsedHistory = screen.getByRole("button", { name: "History" });
    await user.hover(collapsedHistory);
    expect(
      await screen.findByRole("tooltip", { name: "History" }),
    ).toBeInTheDocument();

    await user.click(collapsedHistory);
    expect(onSelectSection).toHaveBeenCalledWith("history");

    await user.click(screen.getByRole("button", { name: "Expand sidebar" }));
    expect(screen.getByText("Daily Survey")).toBeInTheDocument();
    expect(screen.getByText("Alarms")).toBeInTheDocument();
    expect(screen.getByText("Daily Logs")).toBeInTheDocument();
    expect(screen.getByText("History")).toBeInTheDocument();
    expect(screen.getByText("Settings")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Daily Logs" }));
    expect(onSelectSection).toHaveBeenCalledWith("logs");

    await user.click(screen.getByRole("button", { name: "Settings" }));
    expect(onSelectSection).toHaveBeenCalledWith("settings");
  });

  it("shows update indicator dot on Settings when an update is available", () => {
    const { rerender } = render(
      <AppSidebar activeSection="alarms" onSelectSection={vi.fn()} hasUpdate />,
    );

    expect(screen.getByTestId("update-indicator-dot")).toBeInTheDocument();

    rerender(
      <AppSidebar
        activeSection="alarms"
        onSelectSection={vi.fn()}
        collapsed
        hasUpdate
      />,
    );

    expect(
      screen.getByRole("button", { name: "Settings (update available)" }),
    ).toBeInTheDocument();
    expect(screen.getByTestId("update-indicator-dot")).toBeInTheDocument();
  });
});
