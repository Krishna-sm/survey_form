import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Tabs } from "./tabs";

describe("Tabs", () => {
  it("switches active tab via click and notifies onValueChange", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    render(
      <Tabs.Root defaultValue="system" onValueChange={onValueChange}>
        <Tabs.List aria-label="Appearance">
          <Tabs.Tab value="system">System</Tabs.Tab>
          <Tabs.Tab value="light">Light</Tabs.Tab>
          <Tabs.Tab value="dark">Dark</Tabs.Tab>
        </Tabs.List>
      </Tabs.Root>,
    );

    const systemTab = screen.getByRole("tab", { name: "System" });
    const darkTab = screen.getByRole("tab", { name: "Dark" });

    expect(systemTab).toHaveAttribute("aria-selected", "true");
    expect(darkTab).toHaveAttribute("aria-selected", "false");

    await user.click(darkTab);

    expect(onValueChange).toHaveBeenCalled();
    expect(onValueChange.mock.calls[0]?.[0]).toBe("dark");
    expect(darkTab).toHaveAttribute("aria-selected", "true");
    expect(systemTab).toHaveAttribute("aria-selected", "false");
  });
});
