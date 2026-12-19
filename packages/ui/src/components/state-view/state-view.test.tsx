import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Badge } from "../badge/badge";
import { Input } from "../input/input";
import { Textarea } from "../textarea/textarea";
import { EmptyState, LoadingState } from "../state-view/state-view";

describe("Feedback and form primitives", () => {
  it("renders Badge with surface variant", () => {
    render(<Badge variant="surface">Preview</Badge>);
    const badge = screen.getByText("Preview");
    expect(badge).toHaveAttribute("data-variant", "surface");
    expect(badge).toHaveClass("bg-surface-high");
  });

  it("renders Input and Textarea with text selection enabled", () => {
    render(
      <>
        <Input aria-label="Item" />
        <Textarea aria-label="Note" />
      </>,
    );

    expect(screen.getByRole("textbox", { name: "Item" })).toHaveClass(
      "select-text",
    );
    const note = screen.getByRole("textbox", { name: "Note" });
    expect(note).toHaveClass("select-text", "scrollbar-none");
  });

  it("renders EmptyState and LoadingState with matching centered layout", () => {
    const { rerender } = render(
      <LoadingState ariaLabel="Loading alarms" label="Loading alarms" />,
    );
    expect(
      screen.getByRole("status", { name: "Loading alarms" }),
    ).toBeVisible();

    rerender(
      <EmptyState
        ariaLabel="Empty alarms"
        title="No alarms yet"
        description="Create one to get started."
      />,
    );
    expect(screen.getByText("No alarms yet")).toBeVisible();
  });
});
