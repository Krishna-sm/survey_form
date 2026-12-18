import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Tooltip } from "./tooltip";

describe("Tooltip", () => {
  it("opens on hover/focus via Base UI Tooltip", async () => {
    const user = userEvent.setup();

    render(
      <Tooltip.Provider delay={0}>
        <Tooltip.Root>
          <Tooltip.Trigger render={<button type="button">Alarm Info</button>} />
          <Tooltip.Content>Triggers 15m before 11 AM meeting</Tooltip.Content>
        </Tooltip.Root>
      </Tooltip.Provider>,
    );

    const trigger = screen.getByRole("button", { name: "Alarm Info" });
    await user.hover(trigger);

    expect(
      await screen.findByText("Triggers 15m before 11 AM meeting"),
    ).toBeInTheDocument();
  });
});
