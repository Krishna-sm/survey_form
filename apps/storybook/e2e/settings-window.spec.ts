import { expect, test } from "@playwright/test";

test.describe("Settings Window (Storybook Web)", () => {
  test("updates appearance theme, notifications, default snooze, and default notes", async ({
    page,
  }) => {
    await page.goto(
      "/iframe.html?id=desktop-alarmsettings-settingswindow--default&viewMode=story",
    );

    await expect(page.getByRole("heading", { name: "Settings" })).toBeVisible();

    const systemBox = await page
      .getByRole("tab", { name: "System" })
      .boundingBox();
    const lightBox = await page
      .getByRole("tab", { name: "Light" })
      .boundingBox();
    const darkBox = await page.getByRole("tab", { name: "Dark" }).boundingBox();
    expect(systemBox?.y).toBe(lightBox?.y);
    expect(lightBox?.y).toBe(darkBox?.y);

    await page.getByRole("tab", { name: "Dark" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

    await page.getByRole("tab", { name: "Light" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");

    const notificationsSwitch = page.getByRole("switch", {
      name: "System notifications",
    });
    await expect(notificationsSwitch).toBeChecked();
    await notificationsSwitch.click();
    await expect(notificationsSwitch).not.toBeChecked();

    const snoozeTrigger = page.getByRole("combobox", {
      name: "Default Snooze Time",
    });
    await expect(snoozeTrigger).toContainText("None");
    await snoozeTrigger.click();
    await page.getByRole("option", { name: "10 min" }).click();
    await expect(snoozeTrigger).toContainText("10 min");

    await page.getByLabel("Checklist item").fill("Water bottle");
    await page.getByRole("button", { name: "Add" }).click();
    await expect(page.getByText("Water bottle")).toBeVisible();

    await page.getByRole("button", { name: "Remove Water bottle" }).click();
    await expect(page.getByText("Water bottle")).toHaveCount(0);
  });

  test("sidebar switches to Settings section", async ({ page }) => {
    await page.goto(
      "/iframe.html?id=desktop-navigation-appsidebar--default&viewMode=story",
    );

    await page.getByRole("button", { name: "Settings" }).click();
    await expect(page.getByTestId("active-section")).toHaveText("settings");
  });
});
