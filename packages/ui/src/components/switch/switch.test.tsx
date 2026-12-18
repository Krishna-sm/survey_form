import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Switch } from "./switch";

describe("Switch", () => {
  it("toggles checked state and notifies onCheckedChange", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();

    render(
      <Switch.Root
        aria-label="10:45 AM Alarm"
        onCheckedChange={onCheckedChange}
      >
        <Switch.Thumb />
      </Switch.Root>,
    );

    const toggle = screen.getByRole("switch", { name: "10:45 AM Alarm" });
    expect(toggle).not.toBeChecked();

    await user.click(toggle);
    expect(toggle).toBeChecked();
    expect(onCheckedChange).toHaveBeenCalledWith(true, expect.anything());
  });
});
