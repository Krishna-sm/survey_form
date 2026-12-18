import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Radio } from "./Radio";

describe("Radio", () => {
  it("selects a single option inside Radio.Group", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    render(
      <Radio.Group
        defaultValue="5m"
        aria-label="Snooze Duration"
        onValueChange={onValueChange}
      >
        <Radio.Field>
          <Radio.Item value="5m">
            <Radio.Indicator />
          </Radio.Item>
          <Radio.Label>5 minutes</Radio.Label>
        </Radio.Field>
        <Radio.Field>
          <Radio.Item value="10m">
            <Radio.Indicator />
          </Radio.Item>
          <Radio.Label>10 minutes</Radio.Label>
        </Radio.Field>
      </Radio.Group>,
    );

    const fiveMin = screen.getByRole("radio", { name: "5 minutes" });
    const tenMin = screen.getByRole("radio", { name: "10 minutes" });

    expect(fiveMin).toBeChecked();
    expect(tenMin).not.toBeChecked();

    await user.click(tenMin);
    expect(tenMin).toBeChecked();
    expect(fiveMin).not.toBeChecked();
    expect(onValueChange).toHaveBeenCalledWith("10m", expect.anything());
  });
});
