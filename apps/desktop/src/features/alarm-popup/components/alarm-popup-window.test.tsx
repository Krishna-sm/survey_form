import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { AlarmPopupWindow } from "./alarm-popup-window";

const PAYLOAD = {
  templateId: "tpl-meeting-11am",
  timeLabel: "10:45 AM",
  snoozeMinutes: 10,
  todos: [
    { id: "t1", label: "Pitch" },
    { id: "t2", label: "Pen" },
    { id: "t3", label: "Laptop" },
    { id: "t4", label: "Notepad" },
  ],
};

describe("AlarmPopupWindow", () => {
  it("renders single-line time, snooze, background-free todos with strikethrough, and Complete slider", async () => {
    const user = userEvent.setup();
    const onDismissed = vi.fn();

    render(<AlarmPopupWindow payload={PAYLOAD} onDismissed={onDismissed} />);

    const heading = screen.getByRole("heading", { name: "10:45 AM" });
    expect(heading).toHaveClass("whitespace-nowrap");
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();

    const penCheckbox = screen.getByRole("checkbox", { name: "Pen" });
    await user.click(penCheckbox);

    expect(penCheckbox).toBeChecked();
    expect(screen.getByText("Pen")).toHaveClass("line-through");

    await user.click(screen.getByRole("button", { name: "Snooze 10 Min" }));
    expect(onDismissed).toHaveBeenCalledWith("snooze", ["t2"]);

    const sliderHandle = screen.getByRole("button", { name: "Complete" });
    sliderHandle.focus();
    await user.keyboard("{Enter}");
    expect(onDismissed).toHaveBeenCalledWith("complete", ["t2"]);
  });

  it("shows empty checklist illustration when todos is empty", () => {
    render(
      <AlarmPopupWindow
        payload={{
          templateId: "tpl-empty",
          timeLabel: "03:43 PM",
          snoozeMinutes: 10,
          todos: [],
        }}
      />,
    );

    expect(screen.getByText("No checklist items")).toBeInTheDocument();
    expect(
      screen.getByRole("img", { name: "No checklist items illustration" }),
    ).toBeInTheDocument();
  });
});
