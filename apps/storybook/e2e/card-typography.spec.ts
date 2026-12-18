import { expect, test } from "@playwright/test";

test.describe("Card & Typography (Storybook Web)", () => {
  test("renders 11 AM Meeting Prep alarm card composition", async ({
    page,
  }) => {
    await page.goto(
      "/iframe.html?id=components-card--meeting-alarm-story-card&viewMode=story",
    );

    await expect(page.getByText("11 AM Meeting Prep")).toBeVisible();
    await expect(page.getByText("10:45 AM • Mon–Fri")).toBeVisible();

    for (const item of ["Pitch", "Pen", "Laptop", "Notepad"]) {
      await expect(page.getByRole("checkbox", { name: item })).toBeVisible();
    }

    await expect(page.getByRole("button", { name: "Record" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Snooze 5m" })).toBeVisible();
  });

  test("renders Indigo semantic tokens in dark mode", async ({ page }) => {
    await page.goto(
      "/iframe.html?id=foundations-semantic-tokens--indigo-palette&globals=theme:dark&viewMode=story",
    );

    await expect(
      page.getByText("Material 3 Indigo Semantic Tokens"),
    ).toBeVisible();

    const surfaceBg = await page.evaluate(() =>
      getComputedStyle(document.documentElement)
        .getPropertyValue("--md-sys-color-surface")
        .trim(),
    );
    expect(surfaceBg.toLowerCase()).toBe("#121318");
  });

  test("Typography type scale renders descending font sizes", async ({
    page,
  }) => {
    await page.goto(
      "/iframe.html?id=components-typography--type-scale&viewMode=story",
    );

    const displayEl = page.getByText("display-sm — Meeting Prep");
    const bodyEl = page.getByText("body-md — Meeting Prep");

    const displaySize = await displayEl.evaluate((el) =>
      parseFloat(getComputedStyle(el).fontSize),
    );
    const bodySize = await bodyEl.evaluate((el) =>
      parseFloat(getComputedStyle(el).fontSize),
    );

    expect(displaySize).toBeGreaterThan(bodySize);
  });
});
