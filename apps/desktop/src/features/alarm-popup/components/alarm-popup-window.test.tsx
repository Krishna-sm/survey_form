import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { dismissAlarmPopup } from "../api/alarm-popup-api";
import { AlarmPopupWindow } from "./alarm-popup-window";

vi.mock("../api/alarm-popup-api", () => ({
  dismissAlarmPopup: vi.fn(),
}));

const mockedDismissAlarmPopup = vi.mocked(dismissAlarmPopup);

const PAYLOAD = {
  templateId: "tpl-meeting-11am",
  timeLabel: "10:45 AM",
  snoozeMinutes: 10,
  scheduledFor: "2026-12-19T10:45",
  todos: [
    { id: "t1", label: "Pitch" },
    { id: "t2", label: "Pen" },
    { id: "t3", label: "Laptop" },
    { id: "t4", label: "Notepad" },
  ],
};

function createDeferred<T>() {
  let resolve!: (value: T | PromiseLike<T>) => void;
  const promise = new Promise<T>((res) => {
    resolve = res;
  });
  return { promise, resolve };
}

describe("AlarmPopupWindow", () => {
  beforeEach(() => {
    mockedDismissAlarmPopup.mockReset();
    mockedDismissAlarmPopup.mockResolvedValue(undefined);
  });

  it("renders single-line time, background-free todos with strikethrough, and snoozes", async () => {
    const user = userEvent.setup();
    const onDismissed = vi.fn();

    render(<AlarmPopupWindow payload={PAYLOAD} onDismissed={onDismissed} />);

    const heading = screen.getByRole("heading", { name: "10:45 AM" });
    expect(heading).toHaveClass("whitespace-nowrap");
    expect(screen.getByRole("textbox", { name: "Note" })).toBeInTheDocument();

    const penCheckbox = screen.getByRole("checkbox", { name: "Pen" });
    await user.click(penCheckbox);

    expect(penCheckbox).toBeChecked();
    expect(screen.getByText("Pen")).toHaveClass("line-through");

    await user.click(screen.getByRole("button", { name: "Snooze 10 Min" }));
    expect(onDismissed).toHaveBeenCalledWith("snooze", ["t2"]);
  });

  it("completes alarm popup via Complete slider keyboard activation with note", async () => {
    const user = userEvent.setup();
    const onDismissed = vi.fn();

    render(<AlarmPopupWindow payload={PAYLOAD} onDismissed={onDismissed} />);

    await user.click(screen.getByRole("checkbox", { name: "Pen" }));
    await user.type(
      screen.getByRole("textbox", { name: "Note" }),
      "Brought backup charger",
    );

    const sliderHandle = screen.getByRole("button", { name: "Complete" });
    sliderHandle.focus();
    await user.keyboard("{Enter}");
    expect(mockedDismissAlarmPopup).toHaveBeenCalledWith(
      "complete",
      "tpl-meeting-11am",
      {
        scheduledFor: "2026-12-19T10:45",
        checkedItems: [{ id: "t2", label: "Pen" }],
        note: "Brought backup charger",
      },
    );
    expect(onDismissed).toHaveBeenCalledWith(
      "complete",
      ["t2"],
      "Brought backup charger",
    );
  });

  it("disables Snooze, Note, and Complete controls while dismissal is in flight", async () => {
    const deferred = createDeferred<void>();
    mockedDismissAlarmPopup.mockReturnValueOnce(deferred.promise);
    const user = userEvent.setup();
    const onDismissed = vi.fn();

    render(<AlarmPopupWindow payload={PAYLOAD} onDismissed={onDismissed} />);

    const snoozeButton = screen.getByRole("button", { name: "Snooze 10 Min" });
    const noteInput = screen.getByRole("textbox", { name: "Note" });
    const sliderHandle = screen.getByRole("button", { name: "Complete" });

    await user.click(snoozeButton);

    expect(snoozeButton).toBeDisabled();
    expect(noteInput).toBeDisabled();
    expect(sliderHandle).toBeDisabled();

    await user.click(snoozeButton);
    sliderHandle.focus();
    await user.keyboard("{Enter}");

    deferred.resolve();
    await waitFor(() => expect(onDismissed).toHaveBeenCalledTimes(1));
    expect(mockedDismissAlarmPopup).toHaveBeenCalledTimes(1);
    expect(onDismissed).toHaveBeenCalledWith("snooze", []);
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
    expect(screen.getByRole("textbox", { name: "Note" })).toBeInTheDocument();
  });

  it("hides the Snooze button when snoozeMinutes is null", async () => {
    const user = userEvent.setup();
    const onDismissed = vi.fn();

    render(
      <AlarmPopupWindow
        payload={{
          templateId: "tpl-no-snooze",
          timeLabel: "08:00 AM",
          snoozeMinutes: null,
          todos: [{ id: "t1", label: "Water" }],
        }}
        onDismissed={onDismissed}
      />,
    );

    expect(
      screen.queryByRole("button", { name: /Snooze/i }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: "Water" })).toBeInTheDocument();

    const sliderHandle = screen.getByRole("button", { name: "Complete" });
    sliderHandle.focus();
    await user.keyboard("{Enter}");
    expect(onDismissed).toHaveBeenCalledWith("complete", [], undefined);
  });
});
