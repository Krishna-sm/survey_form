import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

if (
  typeof window !== "undefined" &&
  typeof window.PointerEvent === "undefined"
) {
  window.PointerEvent = window.MouseEvent as unknown as typeof PointerEvent;
}

afterEach(() => {
  cleanup();
});
