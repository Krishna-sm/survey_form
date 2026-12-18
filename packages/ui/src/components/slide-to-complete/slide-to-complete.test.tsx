import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { SlideToComplete } from "./slide-to-complete";

describe("SlideToComplete", () => {
  it("completes via keyboard activation for accessibility", async () => {
    const user = userEvent.setup();
    const onComplete = vi.fn();

    render(<SlideToComplete label="Complete" onComplete={onComplete} />);

    const handle = screen.getByRole("button", { name: "Complete" });
    handle.focus();
    await user.keyboard("{Enter}");

    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(screen.getByText("Completed")).toBeInTheDocument();
  });

  it("resets when pointer is released before threshold", () => {
    const onComplete = vi.fn();
    render(<SlideToComplete label="Complete" onComplete={onComplete} />);

    const handle = screen.getByRole("button", { name: "Complete" });
    const track = handle.parentElement as HTMLDivElement;
    Object.defineProperty(track, "clientWidth", {
      value: 300,
      configurable: true,
    });
    handle.setPointerCapture = vi.fn();

    fireEvent.pointerDown(handle, { clientX: 10, pointerId: 1 });
    fireEvent.pointerMove(handle, { clientX: 60, pointerId: 1 });
    fireEvent.pointerUp(handle, { pointerId: 1 });

    expect(onComplete).not.toHaveBeenCalled();
  });

  it("completes when dragged past threshold", () => {
    const onComplete = vi.fn();
    render(<SlideToComplete label="Complete" onComplete={onComplete} />);

    const handle = screen.getByRole("button", { name: "Complete" });
    const track = handle.parentElement as HTMLDivElement;
    Object.defineProperty(track, "clientWidth", {
      value: 300,
      configurable: true,
    });
    handle.setPointerCapture = vi.fn();

    fireEvent.pointerDown(handle, { clientX: 10, pointerId: 1 });
    fireEvent.pointerMove(handle, { clientX: 260, pointerId: 1 });
    fireEvent.pointerUp(handle, { pointerId: 1 });

    expect(onComplete).toHaveBeenCalledTimes(1);
  });
});
