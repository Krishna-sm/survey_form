import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import type { DailyLog } from "../types/daily-logs";
import { DailyLogsWindow } from "./daily-logs-window";

const MOCK_LOG: DailyLog = {
  logDate: "2026-12-23",
  items: [
    { id: "item-1", label: "Fixed alarm wake issue", isDone: true },
    { id: "item-2", label: "Review PR #38", isDone: false },
  ],
  summary: "Finished core desktop work.",
  createdAt: "2026-12-23T06:00:00.000Z",
  updatedAt: "2026-12-23T07:45:00.000Z",
};

describe("DailyLogsWindow", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("shows compact empty state inside the logs section alongside summary and auto-saves on keyup", async () => {
    const user = userEvent.setup();
    render(
      <DailyLogsWindow
        logDate="2026-12-23"
        initialLog={null}
        autoSaveDelayMs={20}
      />,
    );

    expect(
      screen.getByRole("heading", { name: "Daily Logs" }),
    ).toBeInTheDocument();
    expect(screen.getByText("December 2026")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "No logs yet" }),
    ).toBeInTheDocument();
    expect(
      screen.getByPlaceholderText("Write today's summary..."),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Save" }),
    ).not.toBeInTheDocument();

    const input = screen.getByPlaceholderText("Add a log entry");
    await user.type(input, "Ship Slice 1");
    await user.click(screen.getByRole("button", { name: "Add" }));

    expect(screen.getByText("Ship Slice 1")).toBeInTheDocument();
    expect(screen.getByText("0 / 1 completed")).toBeInTheDocument();

    await user.click(screen.getByRole("checkbox", { name: "Ship Slice 1" }));
    expect(screen.getByText("1 / 1 completed")).toBeInTheDocument();

    const summary = screen.getByPlaceholderText("Write today's summary...");
    await user.type(summary, "Completed MVP slice.");

    await waitFor(() => {
      expect(screen.getByText(/^Saved /)).toBeInTheDocument();
    });
  });

  it("switches dates via the horizontal calendar strip and keeps summary borderless", async () => {
    const user = userEvent.setup();
    render(
      <DailyLogsWindow
        logDate="2026-12-23"
        initialLog={MOCK_LOG}
        autoSaveDelayMs={20}
      />,
    );

    expect(screen.getByText(/^Saved /)).toBeInTheDocument();
    expect(screen.getByText("1 / 2 completed")).toBeInTheDocument();
    expect(
      screen
        .getByPlaceholderText("Write today's summary...")
        .closest("[data-variant='outlined']"),
    ).toBeNull();

    await user.click(screen.getByRole("button", { name: "Dec 22, 2026" }));
    expect(
      await screen.findByRole("heading", { name: "No logs yet" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Dec 22, 2026")).toBeInTheDocument();
  });
});
