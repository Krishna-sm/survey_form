import { expect, test } from "@playwright/test";

test.describe("TimePicker (Storybook Web)", () => {
  test("opens Material 3 clock dial popover, selects hour & minute, toggles PM, and updates trigger", async ({
    page,
  }) => {
    await page.goto(
      "/iframe.html?id=design-system-inputs-time-picker--popover&viewMode=story",
    );

    const trigger = page.getByRole("button", { name: "Alarm Time" });
    await expect(trigger).toContainText("10:45 AM");

    await trigger.click();
    await expect(
      page.getByRole("group", { name: "Hour clock dial" }),
    ).toBeVisible();

    await page.getByRole("button", { name: "Hour 11" }).click();
    await expect(
      page.getByRole("group", { name: "Minute clock dial" }),
    ).toBeVisible();

    await page.getByRole("button", { name: "Minute 30" }).click();
    await page.getByRole("button", { name: "PM" }).click();
    await page.getByRole("button", { name: "OK" }).click();

    await expect(trigger).toContainText("11:30 PM");
    await expect(page.getByText("Alarm Time (24h: 23:30)")).toBeVisible();
  });

  test("supports drag gesture directly from dial numbers to rotate hour and auto-advance to minutes", async ({
    page,
  }) => {
    await page.goto(
      "/iframe.html?id=design-system-inputs-time-picker--inline-dial&viewMode=story",
    );

    const dial = page.getByRole("group", { name: "Hour clock dial" });
    const box = await dial.boundingBox();
    expect(box).not.toBeNull();
    if (!box) return;

    const hour12 = page.getByRole("button", { name: "Hour 12" });
    const h12Box = await hour12.boundingBox();
    expect(h12Box).not.toBeNull();
    if (!h12Box) return;

    // Start drag directly on Hour 12 and sweep to 3 o'clock (right edge of dial)
    const startX = h12Box.x + h12Box.width / 2;
    const startY = h12Box.y + h12Box.height / 2;
    const targetX = box.x + box.width - 25;
    const targetY = box.y + box.height / 2;

    await page.mouse.move(startX, startY);
    await page.mouse.down();
    await page.mouse.move(targetX, targetY, { steps: 10 });
    await page.mouse.up();

    // Hour updated to 03 and dial auto-advanced to Minute mode
    await expect(page.getByRole("button", { name: "Select hour" })).toHaveText(
      "03",
    );
    await expect(
      page.getByRole("group", { name: "Minute clock dial" }),
    ).toBeVisible();
  });
});
