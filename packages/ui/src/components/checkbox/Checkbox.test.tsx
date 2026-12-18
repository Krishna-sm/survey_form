import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Checkbox } from "./Checkbox";

describe("Checkbox", () => {
  it("toggles checked state with Base UI and invokes callback", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();

    render(
      <Checkbox.Field>
        <Checkbox.Root onCheckedChange={onCheckedChange}>
          <Checkbox.Indicator />
        </Checkbox.Root>
        <Checkbox.Label>Pitch Deck</Checkbox.Label>
      </Checkbox.Field>,
    );

    const checkbox = screen.getByRole("checkbox", { name: "Pitch Deck" });
    expect(checkbox).not.toBeChecked();

    await user.click(checkbox);
    expect(checkbox).toBeChecked();
    expect(onCheckedChange).toHaveBeenCalledWith(true, expect.anything());
  });

  it("supports indeterminate state", () => {
    render(
      <Checkbox.Field>
        <Checkbox.Root indeterminate>
          <Checkbox.Indicator />
        </Checkbox.Root>
        <Checkbox.Label>Select All Items</Checkbox.Label>
      </Checkbox.Field>,
    );

    const checkbox = screen.getByRole("checkbox", { name: "Select All Items" });
    expect(checkbox).toHaveAttribute("data-indeterminate", "");
  });
});
