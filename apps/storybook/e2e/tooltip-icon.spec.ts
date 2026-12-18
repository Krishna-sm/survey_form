import { expect, test } from "@playwright/test";

test.describe("Tooltip & Icon Registry (Storybook Web)", () => {
  test("Tooltip opens on hover and closes on mouse out", async ({ page }) => {
    await page.goto(
      "/iframe.html?id=components-tooltip--default&viewMode=story",
    );

    const trigger = page.getByRole("button", { name: "Meeting Reminder" });
    await expect(trigger).toBeVisible();

    await trigger.hover();
    const popup = page.getByText(
      "Pops up Pitch, Pen, Laptop, Notepad at 10:45 AM",
    );
    await expect(popup).toBeVisible();

    await page.mouse.move(0, 0);
    await expect(popup).toBeHidden();
  });

  test("Icon gallery renders icons from the single central registry", async ({
    page,
  }) => {
    await page.goto(
      "/iframe.html?id=components-icon--single-registry-gallery&viewMode=story",
    );

    for (const iconName of [
      "alarm",
      "laptop",
      "pen",
      "notebook",
      "presentation",
      "check",
    ]) {
      const svg = page.locator(`[data-icon="${iconName}"]`);
      await expect(svg).toBeVisible();
    }
  });
});
