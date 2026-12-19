import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { IconButton } from "./icon-button";

describe("IconButton", () => {
  it("renders accessible icon button and handles clicks", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();

    render(
      <IconButton
        icon="trash"
        variant="destructive-ghost"
        size="sm"
        aria-label="Delete item"
        onClick={onClick}
      />,
    );

    const button = screen.getByRole("button", { name: "Delete item" });
    expect(button).toHaveAttribute("data-variant", "destructive-ghost");
    expect(button).toHaveAttribute("data-size", "sm");

    await user.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
