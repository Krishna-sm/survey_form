import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Typography } from "./Typography";

describe("Typography", () => {
  it("maps variants to semantic default HTML elements", () => {
    render(<Typography variant="headline-lg">Morning Check-in</Typography>);
    const heading = screen.getByText("Morning Check-in");
    expect(heading.tagName).toBe("H2");
    expect(heading).toHaveAttribute("data-variant", "headline-lg");
  });

  it("supports custom element via `as` and semantic tones", () => {
    render(
      <Typography
        as="label"
        variant="label-lg"
        tone="primary"
        htmlFor="prep-input"
      >
        11 AM Meeting Prep
      </Typography>,
    );
    const label = screen.getByText("11 AM Meeting Prep");
    expect(label.tagName).toBe("LABEL");
    expect(label).toHaveAttribute("data-tone", "primary");
    expect(label).toHaveClass("text-primary");
  });
});
