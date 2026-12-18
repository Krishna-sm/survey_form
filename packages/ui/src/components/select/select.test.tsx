import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Select } from "./select";

describe("Select", () => {
  it("opens options popup and selects an option via click", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    render(
      <Select.Root
        items={{ none: "None", "5": "5 min", "10": "10 min" }}
        defaultValue="none"
        onValueChange={onValueChange}
      >
        <Select.Trigger aria-label="Default Snooze Time" />
        <Select.Content>
          <Select.Item value="none">None</Select.Item>
          <Select.Item value="5">5 min</Select.Item>
          <Select.Item value="10">10 min</Select.Item>
        </Select.Content>
      </Select.Root>,
    );

    const trigger = screen.getByRole("combobox", {
      name: "Default Snooze Time",
    });
    expect(trigger).toHaveTextContent("None");

    // Pre-focus so jsdom user-event's async focus after mousedown does not trigger Base UI's cancel-open guard.
    trigger.focus();
    await user.click(trigger);
    await user.click(await screen.findByRole("option", { name: "10 min" }));

    expect(onValueChange).toHaveBeenCalled();
    expect(onValueChange.mock.calls[0]?.[0]).toBe("10");
    expect(trigger).toHaveTextContent("10 min");
  });
});
