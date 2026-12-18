import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Card } from "./card";

describe("Card", () => {
  it("renders compound slots with Material surface variant", () => {
    const { container } = render(
      <Card.Root variant="outlined" interactive>
        <Card.Header>
          <Card.Title>11 AM Meeting Prep</Card.Title>
          <Card.Description>Triggers daily at 10:45 AM</Card.Description>
        </Card.Header>
        <Card.Content>Pitch, Pen, Laptop, Notepad</Card.Content>
        <Card.Footer>Ready</Card.Footer>
      </Card.Root>,
    );

    expect(container.firstChild).toHaveAttribute("data-variant", "outlined");
    expect(container.firstChild).toHaveAttribute("data-interactive", "true");
    expect(screen.getByText("11 AM Meeting Prep")).toBeInTheDocument();
    expect(screen.getByText("Triggers daily at 10:45 AM")).toBeInTheDocument();
    expect(screen.getByText("Pitch, Pen, Laptop, Notepad")).toBeInTheDocument();
  });
});
