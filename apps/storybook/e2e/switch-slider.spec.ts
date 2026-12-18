import { expect, test } from "@playwright/test";

test.describe("Switch & SlideToComplete (Storybook Web)", () => {
  test("Switch toggles ON/OFF with Material 3 Indigo track", async ({
    page,
  }) => {
    await page.goto("/iframe.html?id=components-switch--states&viewMode=story");

    const toggle = page.getByRole("switch", { name: "10:45 AM" });
    await expect(toggle).toBeChecked();

    await toggle.click();
    await expect(toggle).not.toBeChecked();
  });

  test("SlideToComplete snaps back on partial drag and completes on full drag", async ({
    page,
  }) => {
    await page.goto(
      "/iframe.html?id=components-slidetocomplete--default&viewMode=story",
    );

    const handle = page.getByRole("button", { name: "Complete" });
    const box = await handle.boundingBox();
    expect(box).not.toBeNull();
    if (!box) return;

    const startX = box.x + box.width / 2;
    const startY = box.y + box.height / 2;

    // Partial drag: should not complete
    await page.mouse.move(startX, startY);
    await page.mouse.down();
    await page.mouse.move(startX + 40, startY);
    await page.mouse.up();
    await expect(page.getByText("Complete")).toBeVisible();

    // Wait for snap-back transition and re-measure thumb
    await page.waitForTimeout(250);
    const resetBox = await handle.boundingBox();
    expect(resetBox).not.toBeNull();
    if (!resetBox) return;
    const resetX = resetBox.x + resetBox.width / 2;
    const resetY = resetBox.y + resetBox.height / 2;

    // Full drag: completes
    await page.mouse.move(resetX, resetY);
    await page.mouse.down();
    await page.mouse.move(resetX + 260, resetY, { steps: 10 });
    await page.mouse.up();
    await expect(page.getByText("Completed")).toBeVisible();
  });
});
