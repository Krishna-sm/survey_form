import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { InstallerWindow } from "./installer-window";

describe("InstallerWindow", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("requires Terms & Conditions check, validates location, shows progress, and completes", async () => {
    const user = userEvent.setup();
    const onComplete = vi.fn();

    render(<InstallerWindow onComplete={onComplete} />);

    expect(
      screen.getByRole("complementary", { name: "Installer navigation" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("list", { name: "Installer steps" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Terms and Conditions" }),
    ).toBeInTheDocument();

    const continueBtn = screen.getByRole("button", { name: "Continue" });
    expect(continueBtn).toBeDisabled();

    await user.click(
      screen.getByRole("checkbox", {
        name: "I agree to the Terms and Conditions",
      }),
    );
    expect(continueBtn).toBeEnabled();
    await user.click(continueBtn);

    const locationInput = screen.getByLabelText("Install location");
    expect(locationInput).toHaveValue("/Applications/Daily Survey.app");

    await user.clear(locationInput);
    await user.type(locationInput, "relative-path");
    expect(
      await screen.findByText("Enter a full folder path."),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Install" })).toBeDisabled();

    await user.clear(locationInput);
    await user.type(locationInput, "/Users/demo/Applications/Daily Survey.app");
    const installBtn = screen.getByRole("button", { name: "Install" });
    await waitFor(() => expect(installBtn).toBeEnabled());

    await user.click(installBtn);

    const launchBtn = await screen.findByRole(
      "button",
      { name: "Launch Daily Survey" },
      { timeout: 3000 },
    );
    expect(
      screen.getByText(
        "Installed at /Users/demo/Applications/Daily Survey.app",
      ),
    ).toBeInTheDocument();

    await user.click(launchBtn);
    expect(onComplete).toHaveBeenCalledTimes(1);
  });
});
