import { expect, test } from "@playwright/test";

test.describe("Button (Storybook Web)", () => {
  test("renders all Material 3 variants with theme tokens and transitions", async ({
    page,
  }) => {
    await page.goto(
      "/iframe.html?id=design-system-inputs-button--all-variants&viewMode=story",
    );

    const filledBtn = page.getByRole("button", { name: "filled" });
    await expect(filledBtn).toBeVisible();

    const styles = await filledBtn.evaluate((el) => {
      const cs = getComputedStyle(el);
      return {
        bg: cs.backgroundColor,
        transitionDuration: cs.transitionDuration,
      };
    });

    // Light theme primary (#4355b9 -> rgb(67, 85, 185))
    expect(styles.bg).toBe("rgb(67, 85, 185)");
    expect(styles.transitionDuration).not.toBe("0s");

    const disabledBtn = page.getByRole("button", { name: "disabled" });
    await expect(disabledBtn).toBeDisabled();
    await expect(disabledBtn).toHaveAttribute("data-disabled", "");

    const destructiveGhost = page.getByRole("button", {
      name: "destructive-ghost",
    });
    await expect(destructiveGhost).toBeVisible();
    const destructiveStyles = await destructiveGhost.evaluate((el) => {
      const cs = getComputedStyle(el);
      return { bg: cs.backgroundColor, color: cs.color };
    });
    expect(destructiveStyles.bg).toBe("rgba(0, 0, 0, 0)");
    // Light theme error (#ba1a1a -> rgb(186, 26, 26))
    expect(destructiveStyles.color).toBe("rgb(186, 26, 26)");
  });

  test("switches to Dark primary token when theme=dark", async ({ page }) => {
    await page.goto(
      "/iframe.html?id=design-system-inputs-button--all-variants&globals=theme:dark&viewMode=story",
    );

    const filledBtn = page.getByRole("button", { name: "filled" });
    const bg = await filledBtn.evaluate(
      (el) => getComputedStyle(el).backgroundColor,
    );

    // Dark theme primary (#bac3ff -> rgb(186, 195, 255))
    expect(bg).toBe("rgb(186, 195, 255)");
  });
});
