import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import type { HistoryEntry } from "../types/alarm-history";
import { HistoryWindow } from "./history-window";

const MOCK_ENTRIES: HistoryEntry[] = [
  {
    id: "resp-1",
    templateId: "tpl-1",
    alarmTime: "10:45",
    scheduledFor: "2026-12-18T10:45",
    checkedItems: [{ id: "t1", label: "Pitch" }],
    checklistItems: [
      { id: "t1", label: "Pitch" },
      { id: "t2", label: "Notepad" },
    ],
    status: "completed",
    completedAt: "2026-12-18T10:46:00",
    note: "Brought backup charger\nReady to present",
  },
  {
    id: "resp-2",
    templateId: "tpl-2",
    alarmTime: "09:30",
    scheduledFor: "2026-12-17T09:30",
    checkedItems: [{ id: "t3", label: "Headset" }],
    checklistItems: [{ id: "t3", label: "Headset" }],
    status: "completed",
    completedAt: "2026-12-17T09:31:00",
  },
];

describe("HistoryWindow", () => {
  it("renders single-open read-only accordion without status badges", async () => {
    const user = userEvent.setup();
    render(<HistoryWindow initialEntries={MOCK_ENTRIES} />);

    expect(
      screen.getByRole("heading", { name: "History" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByText("Read-only record of completed checklists"),
    ).not.toBeInTheDocument();
    expect(screen.getByText("Friday, Dec 18, 2026")).toBeInTheDocument();
    expect(screen.getByText("Thursday, Dec 17, 2026")).toBeInTheDocument();
    expect(screen.queryByText("COMPLETED")).not.toBeInTheDocument();

    const firstTrigger = screen.getByRole("button", { name: /10:45 AM/i });
    const secondTrigger = screen.getByRole("button", { name: /09:30 AM/i });

    expect(firstTrigger).toHaveAttribute("aria-expanded", "false");
    expect(secondTrigger).toHaveAttribute("aria-expanded", "false");

    await user.click(firstTrigger);
    expect(firstTrigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Pitch")).toBeVisible();
    expect(screen.getByText("Notepad")).toBeVisible();
    expect(screen.getByText("Note")).toBeVisible();
    expect(screen.getByText(/Brought backup charger/)).toHaveClass(
      "whitespace-pre-wrap",
    );

    // Expanding second entry collapses the first (only one open at a time).
    await user.click(secondTrigger);
    expect(firstTrigger).toHaveAttribute("aria-expanded", "false");
    expect(secondTrigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Headset")).toBeVisible();
    expect(screen.queryByRole("heading", { name: "Note" })).toBeNull();

    // Strictly read-only: no checkboxes or text inputs inside history entries.
    expect(screen.queryAllByRole("checkbox")).toHaveLength(0);
    expect(screen.queryAllByRole("textbox")).toHaveLength(0);
  });

  it("filters history linearly via the calendar and resets with All dates", async () => {
    const user = userEvent.setup();
    render(<HistoryWindow initialEntries={MOCK_ENTRIES} />);

    await user.click(screen.getByRole("button", { name: "Dec 17, 2026" }));
    expect(screen.getByText("Thursday, Dec 17, 2026")).toBeInTheDocument();
    expect(screen.queryByText("Friday, Dec 18, 2026")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Dec 20, 2026" }));
    expect(screen.getByText("No responses on this date")).toBeInTheDocument();

    await user.click(screen.getAllByRole("button", { name: "All dates" })[0]);
    expect(screen.getByText("Friday, Dec 18, 2026")).toBeInTheDocument();
    expect(screen.getByText("Thursday, Dec 17, 2026")).toBeInTheDocument();
  });

  it("shows empty illustration when no history exists", () => {
    render(<HistoryWindow initialEntries={[]} />);

    expect(screen.getByText("No history yet")).toBeInTheDocument();
    expect(
      screen.getByRole("img", { name: "No history illustration" }),
    ).toBeInTheDocument();
  });
});
