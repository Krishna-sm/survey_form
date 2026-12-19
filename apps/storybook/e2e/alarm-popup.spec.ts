import { expect, test } from "@playwright/test";

test.describe("Alarm Popup Window (Storybook Web)", () => {
  test("renders single-line {{time}} aligned at start, Snooze 10 Min, strikethrough checklist, and >>> Complete slider", async ({
    page,
  }) => {
    await page.goto(
      "/iframe.html?id=desktop-alarms-alert-window--default&viewMode=story",
    );

    const heading = page.getByRole("heading", { name: "10:45 AM" });
    await expect(heading).toBeVisible();

    const box = await heading.boundingBox();
    expect(box).not.toBeNull();
    // Single-line display-sm stays under 56px height
    expect(box?.height ?? 999).toBeLessThan(60);

    await expect(
      page.getByRole("button", { name: "Snooze 10 Min" }),
    ).toBeVisible();
    await expect(page.getByRole("textbox", { name: "Note" })).toBeVisible();

    const pitchCheckbox = page.getByRole("checkbox", { name: "Pitch" });
    const sectionBox = await page
      .getByRole("region", { name: "Alarm checklist" })
      .boundingBox();
    const checkboxBox = await pitchCheckbox.boundingBox();
    expect(sectionBox).not.toBeNull();
    expect(checkboxBox).not.toBeNull();
    expect((checkboxBox?.x ?? 0) - (sectionBox?.x ?? 0)).toBeGreaterThanOrEqual(
      11,
    );

    await pitchCheckbox.click();
    await expect(pitchCheckbox).toBeChecked();

    const pitchTextDecoration = await page
      .getByText("Pitch")
      .evaluate((el) => getComputedStyle(el).textDecorationLine);
    expect(pitchTextDecoration).toContain("line-through");

    const sliderHandle = page.getByRole("button", { name: "Complete" });
    await sliderHandle.focus();
    await page.keyboard.press("Enter");
    await expect(page.getByText("Completed")).toBeVisible();
  });

  test("renders empty checklist illustration when alarm has no todos", async ({
    page,
  }) => {
    await page.goto(
      "/iframe.html?id=desktop-alarms-alert-window--empty-checklist&viewMode=story",
    );

    await expect(
      page.getByRole("heading", { name: "No checklist items" }),
    ).toBeVisible();
    await expect(
      page.getByRole("img", { name: "No checklist items illustration" }),
    ).toBeVisible();
    await expect(page.getByRole("textbox", { name: "Note" })).toBeVisible();
  });

  test("hides Snooze button when snooze is disabled", async ({ page }) => {
    await page.goto(
      "/iframe.html?id=desktop-alarms-alert-window--no-snooze&viewMode=story",
    );

    await expect(page.getByRole("heading", { name: "08:00 AM" })).toBeVisible();
    await expect(page.getByRole("button", { name: /Snooze/i })).toHaveCount(0);
    await expect(page.getByRole("checkbox", { name: "Water" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Complete" })).toBeVisible();
  });
});
