import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { useInstaller } from "./use-installer";

describe("useInstaller", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("gates location step until terms are accepted and completes install", async () => {
    const { result } = renderHook(() => useInstaller());

    expect(result.current.step).toBe("terms");
    expect(result.current.termsAccepted).toBe(false);

    act(() => {
      result.current.continueFromTerms();
    });
    expect(result.current.step).toBe("terms");

    act(() => {
      result.current.setTermsAccepted(true);
    });
    act(() => {
      result.current.continueFromTerms();
    });
    expect(result.current.step).toBe("location");

    await act(async () => {
      await result.current.startInstall();
    });

    expect(result.current.step).toBe("complete");
    expect(result.current.progress.percent).toBe(100);
  });
});
