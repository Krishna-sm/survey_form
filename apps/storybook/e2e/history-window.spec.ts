import { expect, test } from "@playwright/test";

test.describe("Sidebar & Alarm History (Storybook Web)", () => {
  test("sidebar switches between Alarms and History sections", async ({
    page,
  }) => {
    await page.goto(
      "/iframe.html?id=desktop-navigation-appsidebar--default&viewMode=story",
    );

    await expect(page.getByTestId("active-section")).toHaveText("alarms");

    const sidebarBox = await page
      .getByRole("complementary", { name: "Primary navigation" })
      .boundingBox();
    const alarmsButtonBox = await page
      .getByRole("button", { name: "Alarms" })
      .boundingBox();
    expect(sidebarBox?.x).toBe(0);
    expect(
      (alarmsButtonBox?.x ?? 0) - (sidebarBox?.x ?? 0),
    ).toBeGreaterThanOrEqual(12);

    await page.getByRole("button", { name: "History" }).click();
    await expect(page.getByTestId("active-section")).toHaveText("history");

    const collapseToggle = page.getByRole("button", {
      name: "Collapse sidebar",
    });
    await collapseToggle.hover();
    await collapseToggle.click();

    await expect(page.getByText("Daily Survey")).toBeHidden();
    const sidebar = page.getByRole("complementary", {
      name: "Primary navigation",
    });
    await expect(sidebar).toHaveAttribute("data-collapsed", "true");
    await expect(async () => {
      const box = await sidebar.boundingBox();
      expect(box?.width ?? 999).toBeLessThanOrEqual(70);
    }).toPass();

    const alarmsIconBtn = page.getByRole("button", { name: "Alarms" });
    await alarmsIconBtn.hover();
    await expect(page.getByRole("tooltip", { name: "Alarms" })).toBeVisible();

    await alarmsIconBtn.click();
    await expect(page.getByTestId("active-section")).toHaveText("alarms");

    await page.getByRole("button", { name: "Expand sidebar" }).click();
    await expect(page.getByText("Daily Survey")).toBeVisible();
  });

  test("renders read-only date-wise linear history and filters via calendar", async ({
    page,
  }) => {
    await page.goto(
      "/iframe.html?id=desktop-alarmhistory-historywindow--default&viewMode=story",
    );

    await expect(page.getByRole("heading", { name: "History" })).toBeVisible();
    await expect(page.getByText("Friday, Dec 18, 2026")).toBeVisible();
    await expect(page.getByText("Thursday, Dec 17, 2026")).toBeVisible();
    await expect(page.getByText("COMPLETED", { exact: true })).toHaveCount(0);

    const firstRow = page.getByRole("button", { name: /10:45 AM/i });
    const secondRow = page.getByRole("button", { name: /09:30 AM/i });
    await expect(firstRow).toHaveAttribute("aria-expanded", "false");

    await firstRow.click();
    await expect(firstRow).toHaveAttribute("aria-expanded", "true");
    await expect(page.getByText("Pitch")).toBeVisible();

    await secondRow.click();
    await expect(firstRow).toHaveAttribute("aria-expanded", "false");
    await expect(secondRow).toHaveAttribute("aria-expanded", "true");
    await expect(page.getByText("Sprint notes")).toBeVisible();
    await expect(page.getByRole("checkbox")).toHaveCount(0);

    await page.getByRole("button", { name: "Dec 17, 2026" }).click();
    await expect(page.getByText("Thursday, Dec 17, 2026")).toBeVisible();
    await expect(page.getByText("Friday, Dec 18, 2026")).toBeHidden();

    await page.getByRole("button", { name: "Dec 20, 2026" }).click();
    await expect(page.getByText("No responses on this date")).toBeVisible();

    await page.getByRole("button", { name: "All dates" }).first().click();
    await expect(page.getByText("Friday, Dec 18, 2026")).toBeVisible();
  });

  test("shows empty history illustration when no responses are recorded", async ({
    page,
  }) => {
    await page.goto(
      "/iframe.html?id=desktop-alarmhistory-historywindow--empty&viewMode=story",
    );

    await expect(page.getByText("No history yet")).toBeVisible();
    await expect(
      page.getByRole("img", { name: "No history illustration" }),
    ).toBeVisible();
  });

  test("shows calendar as a header popover on viewports below lg", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 800, height: 600 });
    await page.goto(
      "/iframe.html?id=desktop-alarmhistory-historywindow--default&viewMode=story",
    );

    const filterTrigger = page.getByRole("button", {
      name: "Filter history by date",
    });
    await expect(filterTrigger).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "December 2026" }),
    ).toBeHidden();

    await filterTrigger.click();
    await expect(
      page.getByRole("heading", { name: "December 2026" }),
    ).toBeVisible();

    await page.getByRole("button", { name: "Dec 17, 2026" }).click();
    await expect(page.getByText("Thursday, Dec 17, 2026")).toBeVisible();
    await expect(page.getByText("Friday, Dec 18, 2026")).toBeHidden();
    await expect(
      page.getByRole("heading", { name: "December 2026" }),
    ).toBeHidden();
  });
});
