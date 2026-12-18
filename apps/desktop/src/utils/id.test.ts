import { describe, expect, it } from "vitest";
import { createId } from "./id";

describe("createId", () => {
  it("generates unique UUID v4 strings", () => {
    const a = createId();
    const b = createId();
    expect(a).not.toBe(b);
    expect(a).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
    );
  });
});
