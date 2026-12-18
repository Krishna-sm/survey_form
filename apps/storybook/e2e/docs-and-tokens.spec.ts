import { expect, test } from "@playwright/test";

test.describe("Storybook Docs, GFM Tables & Tokens (Storybook Web)", () => {
  test("renders semantic tokens and dark background when theme=dark", async ({
    page,
  }) => {
    await page.goto(
      "/iframe.html?id=design-system-foundations-semantic-tokens--color-palette&globals=theme:dark&viewMode=story",
    );

    await expect(page.getByText("Material 3 Semantic Tokens")).toBeVisible();

    const surfaceToken = await page.evaluate(() =>
      getComputedStyle(document.documentElement)
        .getPropertyValue("--md-sys-color-surface")
        .trim(),
    );
    expect(surfaceToken.toLowerCase()).toBe("#121318");
    await expect(page.locator("body")).toHaveCSS(
      "background-color",
      "rgb(18, 19, 24)",
    );
  });

  test("renders component MDX docs with remark-gfm props table, iframe stories, and switches docs + iframe to dark background", async ({
    page,
  }) => {
    await page.goto("/?path=/docs/design-system-inputs-button--docs");

    const previewFrame = page
      .locator("iframe#storybook-preview-iframe")
      .contentFrame();

    await expect(
      previewFrame.getByRole("heading", { name: "Button" }),
    ).toBeVisible();
    await expect(
      previewFrame.getByRole("table").filter({ hasText: "variant" }).first(),
    ).toBeVisible();

    // Switch Storybook toolbar from Light to Dark and verify BOTH outer Docs wrapper and inner story iframe turn dark.
    await page.getByRole("button", { name: "Light" }).click();
    await page.getByRole("option", { name: "Dark" }).click();

    await expect(previewFrame.locator(".sbdocs-wrapper")).toHaveCSS(
      "background-color",
      "rgb(18, 19, 24)",
    );

    const storyFrame = previewFrame.locator(
      "iframe#iframe--design-system-inputs-button--default",
    );
    await expect(storyFrame).toBeVisible();
    const innerContent = storyFrame.contentFrame();
    await expect(
      innerContent.getByRole("button", { name: "Set 10:45 AM Alarm" }),
    ).toBeVisible();
    await expect(innerContent.locator("html")).toHaveAttribute(
      "data-theme",
      "dark",
    );
    await expect(innerContent.locator("body")).toHaveCSS(
      "background-color",
      "rgb(18, 19, 24)",
    );
  });
});
