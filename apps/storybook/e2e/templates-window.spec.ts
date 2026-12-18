import { expect, test } from "@playwright/test";

test.describe("Templates Window (Storybook Web)", () => {
  test("shows empty illustration with single primary Add New and hides header action", async ({
    page,
  }) => {
    await page.goto(
      "/iframe.html?id=desktop-alarmtemplates-templateswindow--empty&viewMode=story",
    );

    await expect(
      page.getByRole("heading", { name: "Alarms", exact: true }),
    ).toBeHidden();
    await expect(page.getByText("No alarms yet")).toBeVisible();
    await expect(
      page.getByRole("img", { name: "No alarms illustration" }),
    ).toBeVisible();
    await expect(page.getByRole("button", { name: "Add New" })).toHaveCount(1);

    await page.getByRole("button", { name: "Add New" }).click();
    await expect(page.getByText("Add Alarm")).toBeVisible();
    await expect(page.getByRole("button", { name: "Save" })).toBeDisabled();

    await page.getByRole("radio", { name: "10 min" }).click();
    await expect(page.getByRole("button", { name: "Save" })).toBeEnabled();
    await page.getByRole("button", { name: "Save" }).click();

    await expect(page.getByText("Add Alarm")).toBeHidden();
    await expect(page.getByRole("switch")).toHaveCount(1);
  });

  test("shows Add New + {{time}} alarm rows without text input clutter and allows adding alarm", async ({
    page,
  }) => {
    await page.goto(
      "/iframe.html?id=desktop-alarmtemplates-templateswindow--default&viewMode=story",
    );

    await expect(page.getByRole("button", { name: "Add New" })).toBeVisible();
    await expect(page.getByText("10:45 AM")).toBeVisible();
    await expect(page.getByText("Weekdays")).toBeVisible();
    await expect(page.getByRole("textbox")).toHaveCount(0);

    const alarmsSectionBox = await page
      .getByRole("region", { name: "Alarms" })
      .boundingBox();
    const firstCardBox = await page
      .locator('[data-variant="elevated"]')
      .first()
      .boundingBox();
    expect(
      (firstCardBox?.x ?? 0) - (alarmsSectionBox?.x ?? 0),
    ).toBeGreaterThanOrEqual(8);
    expect(
      (firstCardBox?.y ?? 0) - (alarmsSectionBox?.y ?? 0),
    ).toBeGreaterThanOrEqual(8);

    const toggle = page.getByRole("switch", { name: "Toggle 10:45 AM alarm" });
    await expect(toggle).toBeChecked();
    await toggle.click();
    await expect(toggle).not.toBeChecked();

    await page.getByRole("button", { name: "Add New" }).click();
    await expect(page.getByText("Add Alarm")).toBeVisible();

    await page.getByRole("button", { name: "Alarm Time" }).click();
    await page.getByRole("button", { name: "Hour 11" }).click();
    await page.getByRole("button", { name: "Minute 00" }).click();
    await page.getByRole("button", { name: "AM" }).click();
    await page.getByRole("button", { name: "OK" }).click();

    await expect(page.getByRole("button", { name: "Monday" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(page.getByRole("button", { name: "Sunday" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
    await page.getByRole("button", { name: "Sunday" }).click();

    await page.getByRole("radio", { name: "10 min" }).click();

    await page.getByLabel("Checklist item").fill("Charger");
    await page.getByRole("button", { name: "Add" }).click();
    await page.getByRole("button", { name: "Save" }).click();

    await expect(page.getByText("Add Alarm")).toBeHidden();
    await expect(page.getByText("11:00 AM")).toBeVisible();
    await expect(page.getByText("Every day")).toBeVisible();
  });
});
