import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { makeUpdaterState } from "../updater-fixtures";
import { UpdateBanner } from "./update-banner";

describe("UpdateBanner", () => {
  it("stays hidden when no update is ready or when dismissed", () => {
    const { rerender, container } = render(
      <UpdateBanner updater={makeUpdaterState({ status: "idle" })} />,
    );
    expect(container).toBeEmptyDOMElement();

    rerender(
      <UpdateBanner
        updater={makeUpdaterState({
          status: "ready",
          availableVersion: "0.1.2",
          bannerDismissed: true,
        })}
      />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it("shows version badge and calls restart or dismiss handlers", async () => {
    const user = userEvent.setup();
    const updater = makeUpdaterState({
      status: "ready",
      availableVersion: "0.1.2",
      installAndRestart: vi.fn(async () => {}),
      dismissBanner: vi.fn(),
    });

    render(<UpdateBanner updater={updater} />);

    expect(screen.getByText("v0.1.2")).toBeInTheDocument();
    expect(
      screen.getByText("Update downloaded and ready to install."),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Restart to update" }));
    expect(updater.installAndRestart).toHaveBeenCalledTimes(1);

    await user.click(
      screen.getByRole("button", { name: "Dismiss update banner" }),
    );
    expect(updater.dismissBanner).toHaveBeenCalledTimes(1);
  });

  it("disables restart and hides dismiss while installing", () => {
    render(
      <UpdateBanner
        updater={makeUpdaterState({
          status: "installing",
          availableVersion: "0.1.2",
        })}
      />,
    );

    expect(
      screen.getByRole("button", { name: "Restarting..." }),
    ).toBeDisabled();
    expect(
      screen.queryByRole("button", { name: "Dismiss update banner" }),
    ).not.toBeInTheDocument();
  });
});
