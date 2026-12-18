import { describe, expect, it } from "vitest";
import { cn } from "./cn";

describe("cn", () => {
  it("merges conditional classes and resolves tailwind conflicts", () => {
    const isSelected = false;
    expect(cn("px-4 py-2", isSelected && "hidden", "px-6")).toBe("py-2 px-6");
  });
});
