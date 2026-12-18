import { expect, test } from "@playwright/test";

test.describe("Templates Window (Storybook Web)", () => {
  test("shows empty illustration with single primary Add New and hides header action", async ({
    page,
  }) => {
    await page.goto(
      "/iframe.html?id=desktop-alarmtemplates-templateswindow--empty&viewMode=story",
    );

    await expect(page.getByText("No alarms yet")).toBeVisible();
    await expect(
      page.getByRole("img", { name: "No alarms illustration" }),
    ).toBeVisible();
    await expect(page.getByRole("button", { name: "Add New" })).toHaveCount(1);

    await page.getByRole("button", { name: "Add New" }).click();
    await expect(page.getByText("New Alarm Template")).toBeVisible();
  });

  test("shows Add New + {{time}} alarm rows without text input clutter and allows adding alarm", async ({
    page,
  }) => {
    await page.goto(
      "/iframe.html?id=desktop-alarmtemplates-templateswindow--default&viewMode=story",
    );

    await expect(page.getByRole("button", { name: "Add New" })).toBeVisible();
    await expect(page.getByText("10:45 AM")).toBeVisible();
    await expect(page.getByRole("textbox")).toHaveCount(0);

    const toggle = page.getByRole("switch", { name: "Toggle 10:45 AM alarm" });
    await expect(toggle).toBeChecked();
    await toggle.click();
    await expect(toggle).not.toBeChecked();

    await page.getByRole("button", { name: "Add New" }).click();
    await expect(page.getByText("New Alarm Template")).toBeVisible();

    await page.getByLabel("Todo item").fill("Charger");
    await page.getByRole("button", { name: "Add" }).click();
    await page.getByRole("button", { name: "Save" }).click();

    await expect(page.getByText("New Alarm Template")).toBeHidden();
  });
});
