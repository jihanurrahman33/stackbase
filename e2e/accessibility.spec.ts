import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const password = "long-enough-password";

/** Fails on any automatically detectable accessibility violation. */
async function expectAccessible(page: Page, path: string) {
  await page.goto(path);
  await page.waitForLoadState("networkidle");
  const { violations } = await new AxeBuilder({ page }).analyze();
  const found = violations.map((v) => `${path}: ${v.id} (${v.nodes[0]?.target.join(" ")})`);
  expect(found).toEqual([]);
  await page.setViewportSize({ width: 360, height: 760 });
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow, `${path} scrolls sideways on a phone`).toBeLessThanOrEqual(0);
  await page.setViewportSize({ width: 1280, height: 720 });
}

test("public and signed-in pages are accessible and fit a phone", async ({ page }) => {
  for (const path of ["/", "/feed", "/feed/collections", "/login", "/register", "/forgot-password"]) {
    await expectAccessible(page, path);
  }

  // A mistyped address is "not found", not a claim that a session ended.
  await page.goto("/no-such-page");
  await expect(page.getByRole("heading", { name: "This page is not in the stack" })).toBeVisible();
  await expect(page).not.toHaveURL(/login/);

  await page.goto("/register");
  await page.getByLabel("Name").fill("Access Check");
  await page.getByLabel("Email").fill(`a11y-${Date.now()}@example.com`);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.getByRole("heading", { name: "Your stack" })).toBeVisible();

  await page.goto("/snippets/new");
  await page.getByLabel("Title").fill("Accessible snippet");
  await page.getByLabel("Code").fill("const reachable = true; // by everyone");
  await page.getByRole("button", { name: "Save snippet" }).click();
  await page.waitForURL(/snippets\/[0-9a-f-]{36}$/);
  const detail = new URL(page.url()).pathname;

  for (const path of ["/", "/dashboard", "/dashboard/feed", "/snippets", detail, "/collections", "/settings", "/no-such-page"]) {
    await expectAccessible(page, path);
  }

  await page.goto("/settings");
  await page.getByLabel("Confirm with your password").fill(password);
  await page.getByRole("button", { name: "Delete my account and library" }).click();
  await expect(page.getByRole("heading", { name: "Stop losing what you learn." })).toBeVisible();
});
