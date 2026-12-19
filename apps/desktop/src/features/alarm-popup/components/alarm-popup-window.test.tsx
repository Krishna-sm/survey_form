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
          scheduledFor: "2026-12-19T08:00",
          todos: [{ id: "t1", label: "Water" }],
        }}
        onDismissed={onDismissed}
      />,
    );

    expect(
      screen.queryByRole("button", { name: /Snooze/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Close preview" }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: "Water" })).toBeInTheDocument();

    const sliderHandle = screen.getByRole("button", { name: "Complete" });
    sliderHandle.focus();
    await user.keyboard("{Enter}");
    expect(onDismissed).toHaveBeenCalledWith("complete", [], undefined);
  });

  it("shows Preview badge without custom close or Snooze button in preview mode", () => {
    render(
      <AlarmPopupWindow
        payload={{
          templateId: "tpl-preview",
          timeLabel: "10:00 AM",
          snoozeMinutes: 5,
          todos: [{ id: "t1", label: "Water" }],
          todayStatus: {
            scheduledFor: "2026-12-19T10:00",
            isScheduledToday: true,
            isCompletedToday: false,
          },
        }}
      />,
    );

    const previewBadge = screen.getByText("Preview");
    expect(previewBadge).toBeInTheDocument();
    expect(previewBadge).toHaveClass("bg-surface-high");
    expect(
      screen.queryByRole("button", { name: /Snooze/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Close preview" }),
    ).not.toBeInTheDocument();
  });

  it("submits today's slot only when Today off is enabled in preview mode", async () => {
    const user = userEvent.setup();
    const onDismissed = vi.fn();

    const { unmount } = render(
      <AlarmPopupWindow
        payload={{
          templateId: "tpl-preview-dry",
          timeLabel: "10:00 AM",
          snoozeMinutes: 5,
          todos: [{ id: "t1", label: "Water" }],
          todayStatus: {
            scheduledFor: "2026-12-19T10:00",
            isScheduledToday: true,
            isCompletedToday: false,
          },
        }}
        onDismissed={onDismissed}
      />,
    );

    const sliderDry = screen.getByRole("button", { name: "Complete" });
    sliderDry.focus();
    await user.keyboard("{Enter}");
    expect(mockedDismissAlarmPopup).toHaveBeenCalledWith(
      "complete",
      "tpl-preview-dry",
      {
        scheduledFor: undefined,
        checkedItems: [],
      },
    );
    unmount();

    mockedDismissAlarmPopup.mockClear();
    render(
      <AlarmPopupWindow
        payload={{
          templateId: "tpl-preview-submit",
          timeLabel: "10:00 AM",
          snoozeMinutes: 5,
          todos: [{ id: "t1", label: "Water" }],
          todayStatus: {
            scheduledFor: "2026-12-19T10:00",
            isScheduledToday: true,
            isCompletedToday: false,
          },
        }}
        onDismissed={onDismissed}
      />,
    );

    const todayOffSwitch = screen.getByRole("switch", { name: "Today off" });
    expect(todayOffSwitch).not.toBeChecked();
    await user.click(screen.getByText("Today off"));
    expect(todayOffSwitch).toBeChecked();

    await user.click(screen.getByRole("checkbox", { name: "Water" }));
    await user.type(
      screen.getByRole("textbox", { name: "Note" }),
      "Done early",
    );

    const sliderToday = screen.getByRole("button", { name: "Complete Today" });
    sliderToday.focus();
    await user.keyboard("{Enter}");

    expect(mockedDismissAlarmPopup).toHaveBeenCalledWith(
      "complete",
      "tpl-preview-submit",
      {
        scheduledFor: "2026-12-19T10:00",
        checkedItems: [{ id: "t1", label: "Water" }],
        note: "Done early",
      },
    );
  });

  it("disables Today off switch when already completed or not scheduled today", () => {
    const { rerender } = render(
      <AlarmPopupWindow
        payload={{
          templateId: "tpl-done",
          timeLabel: "10:00 AM",
          snoozeMinutes: 5,
          todos: [],
          todayStatus: {
            scheduledFor: "2026-12-19T10:00",
            isScheduledToday: true,
            isCompletedToday: true,
          },
        }}
      />,
    );

    expect(
      screen.getByText("Already submitted for today."),
    ).toBeInTheDocument();
    const completedSwitch = screen.getByRole("switch", { name: "Today off" });
    expect(completedSwitch).toBeChecked();
    expect(completedSwitch).toHaveAttribute("aria-disabled", "true");

    rerender(
      <AlarmPopupWindow
        payload={{
          templateId: "tpl-off-day",
          timeLabel: "10:00 AM",
          snoozeMinutes: 5,
          todos: [],
          todayStatus: {
            scheduledFor: "2026-12-19T10:00",
            isScheduledToday: false,
            isCompletedToday: false,
          },
        }}
      />,
    );

    expect(screen.getByText("Not scheduled for today.")).toBeInTheDocument();
    const offDaySwitch = screen.getByRole("switch", { name: "Today off" });
    expect(offDaySwitch).not.toBeChecked();
    expect(offDaySwitch).toHaveAttribute("aria-disabled", "true");

    rerender(
      <AlarmPopupWindow
        payload={{
          templateId: "tpl-disabled",
          timeLabel: "10:00 AM",
          snoozeMinutes: 5,
          todos: [],
          todayStatus: {
            scheduledFor: "2026-12-19T10:00",
            isEnabled: false,
            isScheduledToday: true,
            isCompletedToday: false,
          },
        }}
      />,
    );

    expect(screen.getByText("Alarm is turned off.")).toBeInTheDocument();
    const disabledAlarmSwitch = screen.getByRole("switch", {
      name: "Today off",
    });
    expect(disabledAlarmSwitch).not.toBeChecked();
    expect(disabledAlarmSwitch).toHaveAttribute("aria-disabled", "true");
  });
});
