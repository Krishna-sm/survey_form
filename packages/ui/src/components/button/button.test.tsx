import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Button } from "./button";

describe("Button", () => {
  it("renders compound composition and triggers onClick", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();

    render(
      <Button.Root variant="tonal" onClick={onClick}>
        <Button.Icon name="alarm" />
        <Button.Label>Trigger Alarm</Button.Label>
      </Button.Root>,
    );

    const button = screen.getByRole("button", { name: "Trigger Alarm" });
    expect(button).toHaveAttribute("data-variant", "tonal");

    await user.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("respects disabled state via Base UI", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();

    render(
      <Button variant="filled" disabled onClick={onClick}>
        Save Template
      </Button>,
    );

    const button = screen.getByRole("button", { name: "Save Template" });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("data-disabled", "");

    await user.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("supports destructive-ghost variant with error token", () => {
    render(
      <Button.Root variant="destructive-ghost">
        <Button.Icon name="trash" />
        <Button.Label>Delete</Button.Label>
      </Button.Root>,
    );

    const button = screen.getByRole("button", { name: "Delete" });
    expect(button).toHaveAttribute("data-variant", "destructive-ghost");
    expect(button).toHaveClass("bg-transparent", "text-error");
  });
});
