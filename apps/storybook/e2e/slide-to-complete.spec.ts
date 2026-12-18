import { expect, test } from "@playwright/test";

test.describe("SlideToComplete (Storybook Web)", () => {
  test("snaps back on partial drag and completes on full drag", async ({
    page,
  }) => {
    await page.goto(
      "/iframe.html?id=design-system-actions-slide-to-complete--default&viewMode=story",
    );

    const handle = page.getByRole("button", { name: "Complete" });
    const box = await handle.boundingBox();
    expect(box).not.toBeNull();
    if (!box) return;

    const startX = box.x + box.width / 2;
    const startY = box.y + box.height / 2;

    await page.mouse.move(startX, startY);
    await page.mouse.down();
    await page.mouse.move(startX + 40, startY);
    await page.mouse.up();
    await expect(page.getByText("Complete")).toBeVisible();

    await page.waitForTimeout(250);
    const resetBox = await handle.boundingBox();
    expect(resetBox).not.toBeNull();
    if (!resetBox) return;
    const resetX = resetBox.x + resetBox.width / 2;
    const resetY = resetBox.y + resetBox.height / 2;

    await page.mouse.move(resetX, resetY);
    await page.mouse.down();
    await page.mouse.move(resetX + 260, resetY, { steps: 10 });
    await page.mouse.up();
    await expect(page.getByText("Completed")).toBeVisible();
  });
});
