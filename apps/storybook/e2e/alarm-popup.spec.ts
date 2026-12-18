import { expect, test } from "@playwright/test";

test.describe("Alarm Popup Window (Storybook Web)", () => {
  test("renders {{time}}, Snooze 10 Min, strikethrough checklist, and >>> Complete slider", async ({
    page,
  }) => {
    await page.goto(
      "/iframe.html?id=desktop-alarmpopup-alarmpopupwindow--default&viewMode=story",
    );

    await expect(page.getByText("10:45 AM")).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Snooze 10 Min" }),
    ).toBeVisible();
    await expect(page.getByRole("textbox")).toHaveCount(0);

    const pitchCheckbox = page.getByRole("checkbox", { name: "Pitch" });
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
});
