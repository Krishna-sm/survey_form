import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ICON_NAMES, ICON_REGISTRY, Icon } from "./Icon";

describe("Icon & Registry", () => {
  it("exposes registered icons from the central registry", () => {
    expect(ICON_NAMES.length).toBeGreaterThan(10);
    expect(ICON_REGISTRY.laptop).toBeDefined();
  });

  it("renders accessible icon when label is provided and decorative by default", () => {
    const { rerender } = render(<Icon name="alarm" size="lg" />);
    const decorative = document.querySelector('[data-icon="alarm"]');
    expect(decorative).toHaveAttribute("aria-hidden", "true");
    expect(decorative).toHaveAttribute("width", "24");

    rerender(<Icon name="bell" label="Alarm active" />);
    expect(
      screen.getByRole("img", { name: "Alarm active" }),
    ).toBeInTheDocument();
  });
});
