import {
  DATE_PATTERNS,
  formatDateInput,
  getCurrentTime,
} from "@survey-form/lib/date";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { TimePicker } from "./time-picker";

describe("TimePicker", () => {
  it("defaults to current time when no value/defaultValue is provided, and supports empty placeholder", () => {
    const expectedCurrent = formatDateInput(
      getCurrentTime(),
      DATE_PATTERNS.TIME_12H,
    );
    const { rerender } = render(
      <TimePicker.Root>
        <TimePicker.Trigger />
      </TimePicker.Root>,
    );

    expect(
      screen.getByRole("button", { name: "Alarm Time" }),
    ).toHaveTextContent(expectedCurrent);

    rerender(
      <TimePicker.Root defaultValue="" value="">
        <TimePicker.Trigger />
      </TimePicker.Root>,
    );
    expect(
      screen.getByRole("button", { name: "Alarm Time" }),
    ).toHaveTextContent("Select time");
  });

  it("opens popover, selects hour -> minute on dial, toggles AM/PM, and emits HH:MM", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    render(
      <TimePicker.Root defaultValue="10:45" onValueChange={onValueChange}>
        <TimePicker.Trigger />
        <TimePicker.Popover />
      </TimePicker.Root>,
    );

    const trigger = screen.getByRole("button", { name: "Alarm Time" });
    expect(trigger).toHaveTextContent("10:45 AM");

    await user.click(trigger);

    await user.click(screen.getByRole("button", { name: "Hour 11" }));
    expect(onValueChange).toHaveBeenLastCalledWith("11:45");

    await user.click(screen.getByRole("button", { name: "Minute 15" }));
    expect(onValueChange).toHaveBeenLastCalledWith("11:15");

    await user.click(screen.getByRole("button", { name: "PM" }));
    expect(onValueChange).toHaveBeenLastCalledWith("23:15");

    await user.click(screen.getByRole("button", { name: "OK" }));
    expect(trigger).toHaveTextContent("11:15 PM");
  });

  it("supports drag gestures starting directly on dial numbers", () => {
    const onValueChange = vi.fn();
    render(
      <TimePicker.Root defaultValue="00:00" onValueChange={onValueChange}>
        <TimePicker.Header />
        <TimePicker.Dial />
      </TimePicker.Root>,
    );

    const dial = screen.getByRole("group", { name: "Hour clock dial" });
    dial.getBoundingClientRect = () =>
      ({
        left: 0,
        top: 0,
        width: 240,
        height: 240,
        right: 240,
        bottom: 240,
        x: 0,
        y: 0,
        toJSON: () => {},
      }) as DOMRect;
    dial.setPointerCapture = vi.fn();

    const hour12 = screen.getByRole("button", { name: "Hour 12" });
    fireEvent.pointerDown(hour12, { clientX: 120, clientY: 30, pointerId: 1 });
    fireEvent.pointerMove(dial, { clientX: 210, clientY: 120, pointerId: 1 });
    expect(onValueChange).toHaveBeenLastCalledWith("03:00");

    fireEvent.pointerUp(dial, { clientX: 210, clientY: 120, pointerId: 1 });
    expect(
      screen.getByRole("group", { name: "Minute clock dial" }),
    ).toBeInTheDocument();
  });

  it("supports patternable valuePattern and displayPattern via lib/date", () => {
    render(
      <TimePicker.Root
        defaultValue="02:30 PM"
        valuePattern="hh:mm a"
        displayPattern="HH:mm"
      >
        <TimePicker.Trigger />
      </TimePicker.Root>,
    );

    expect(
      screen.getByRole("button", { name: "Alarm Time" }),
    ).toHaveTextContent("14:30");
  });

  it("supports keyboard stepping on Header hour and minute controls", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    render(
      <TimePicker.Root defaultValue="10:45" onValueChange={onValueChange}>
        <TimePicker.Header />
        <TimePicker.Dial />
      </TimePicker.Root>,
    );

    const hourBtn = screen.getByRole("button", { name: "Select hour" });
    hourBtn.focus();
    await user.keyboard("{ArrowUp}");
    expect(onValueChange).toHaveBeenLastCalledWith("11:45");

    const minBtn = screen.getByRole("button", { name: "Select minute" });
    minBtn.focus();
    await user.keyboard("{ArrowDown}");
    expect(onValueChange).toHaveBeenLastCalledWith("11:44");
  });
});
