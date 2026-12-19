import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Spinner } from "./spinner";

describe("Spinner", () => {
  it("renders accessible status indicator with requested size", () => {
    render(<Spinner size="lg" label="Loading alarms" />);

    const spinner = screen.getByRole("status", { name: "Loading alarms" });
    expect(spinner).toHaveAttribute("data-size", "lg");
    expect(spinner).toHaveClass("motion-safe:animate-spin");
  });
});
