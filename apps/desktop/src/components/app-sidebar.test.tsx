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

    expect(screen.queryByText("Daily Survey")).not.toBeInTheDocument();
    expect(screen.queryByText("Alarms")).not.toBeInTheDocument();
    expect(screen.queryByText("History")).not.toBeInTheDocument();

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
    expect(screen.getByText("History")).toBeInTheDocument();
    expect(screen.getByText("Settings")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Settings" }));
    expect(onSelectSection).toHaveBeenCalledWith("settings");
  });
});
