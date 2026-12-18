import { expect, test } from "@playwright/test";

test.describe("Installer Window (Storybook Web)", () => {
  test("blocks continue until Terms are accepted, validates location, and finishes install", async ({
    page,
  }) => {
    await page.goto(
      "/iframe.html?id=desktop-installer-installerwindow--terms-step&viewMode=story",
    );

    await expect(
      page.getByRole("complementary", { name: "Installer navigation" }),
    ).toBeVisible();
    await expect(
      page.getByRole("list", { name: "Installer steps" }),
    ).toBeVisible();

    const sidebarBox = await page
      .getByRole("complementary", { name: "Installer navigation" })
      .boundingBox();
    expect(sidebarBox?.x).toBe(0);

    const continueBtn = page.getByRole("button", { name: "Continue" });
    await expect(continueBtn).toBeDisabled();

    await page
      .getByRole("checkbox", { name: "I agree to the Terms and Conditions" })
      .click();
    await expect(continueBtn).toBeEnabled();
    await continueBtn.click();

    const locationInput = page.getByRole("textbox", {
      name: "Install location",
    });
    await expect(locationInput).toHaveValue("/Applications/Daily Survey.app");

    await locationInput.fill("invalid-relative");
    await expect(page.getByText("Enter a full folder path.")).toBeVisible();
    await expect(page.getByRole("button", { name: "Install" })).toBeDisabled();

    await locationInput.fill("/Applications/Daily Survey.app");
    const installBtn = page.getByRole("button", { name: "Install" });
    await expect(installBtn).toBeEnabled();
    await installBtn.click();

    await expect(
      page.getByRole("button", { name: "Launch Daily Survey" }),
    ).toBeVisible({ timeout: 5000 });
  });

  test("renders live progress indicator at 62%", async ({ page }) => {
    await page.goto(
      "/iframe.html?id=desktop-installer-installerwindow--installing-progress&viewMode=story",
    );

    await expect(
      page.getByText("Configuring install location..."),
    ).toBeVisible();
    const progressBar = page.getByRole("progressbar");
    await expect(progressBar).toHaveAttribute("aria-valuenow", "62");
    await expect(page.getByText("62%")).toBeVisible();
  });
});
