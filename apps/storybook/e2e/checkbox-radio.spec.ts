import { expect, test } from "@playwright/test";

test.describe("Checkbox & Radio (Storybook Web)", () => {
  test("MeetingChecklist handles indeterminate and toggles all 4 meeting items", async ({
    page,
  }) => {
    await page.goto(
      "/iframe.html?id=components-checkbox--meeting-checklist&viewMode=story",
    );

    const selectAll = page.getByRole("checkbox", {
      name: /All Meeting Items/i,
    });
    await expect(selectAll).toHaveAttribute("data-indeterminate", "");

    const pen = page.getByRole("checkbox", { name: "Pen" });
    const notepad = page.getByRole("checkbox", { name: "Notepad" });

    await pen.click();
    await expect(pen).toBeChecked();

    await notepad.focus();
    await page.keyboard.press("Space");
    await expect(notepad).toBeChecked();

    await expect(selectAll).toBeChecked();
    await expect(selectAll).toHaveAttribute("data-checked", "");
    await expect(selectAll).not.toHaveAttribute("data-indeterminate", "");
  });

  test("RadioGroup updates selection via click and ArrowDown", async ({
    page,
  }) => {
    await page.goto(
      "/iframe.html?id=components-radio--snooze-options&viewMode=story",
    );

    const fiveMin = page.getByRole("radio", {
      name: "5 minutes before meeting",
      exact: true,
    });
    const tenMin = page.getByRole("radio", {
      name: "10 minutes before meeting",
      exact: true,
    });
    const fifteenMin = page.getByRole("radio", {
      name: "15 minutes before meeting",
      exact: true,
    });

    await expect(fiveMin).toBeChecked();
    await fiveMin.focus();
    await page.keyboard.press("ArrowDown");

    await expect(tenMin).toBeChecked();
    await expect(fiveMin).not.toBeChecked();

    await fifteenMin.click();
    await expect(fifteenMin).toBeChecked();
  });
});
