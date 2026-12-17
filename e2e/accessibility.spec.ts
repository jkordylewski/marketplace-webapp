import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

async function expectNoViolations(page: Page) {
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
}

test.describe("accessibility (Section 508 / WCAG 2.1 AA)", () => {
  test("home page", async ({ page }) => {
    await page.goto("/");
    await expectNoViolations(page);
  });

  test("signup page", async ({ page }) => {
    await page.goto("/signup");
    await expectNoViolations(page);
  });

  test("login page", async ({ page }) => {
    await page.goto("/login");
    await expectNoViolations(page);
  });

  test("listing detail page", async ({ page }) => {
    await page.goto("/");
    await page.locator("a[href^='/listings/']").first().click();
    await page.waitForURL(/\/listings\/[^/]+$/);
    await expectNoViolations(page);
  });

  test("authenticated pages (dashboard, favorites, messages, new listing)", async ({
    page,
  }) => {
    await page.goto("/login");
    await page.getByLabel("Email").fill("alice@example.com");
    await page.getByLabel("Password").fill("password123");
    await page.getByRole("button", { name: "Sign in" }).click();
    await page.waitForURL("/");

    for (const path of ["/dashboard", "/favorites", "/messages", "/listings/new"]) {
      await page.goto(path);
      await expectNoViolations(page);
    }
  });
});
