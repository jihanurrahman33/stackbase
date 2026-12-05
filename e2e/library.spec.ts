import { expect, test, type Page } from "@playwright/test";

const password = "long-enough-password";

async function shot(page: Page, name: string) {
  if (process.env.E2E_SHOTS) {
    await page.screenshot({ path: `${process.env.E2E_SHOTS}/${name}.png`, animations: "disabled" });
  }
}

test("a developer builds, searches and organises a library", async ({ page }) => {
  const problems: string[] = [];
  page.on("pageerror", (error) => problems.push(`${page.url()}: ${error.message}`));

  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Stop losing what you learn." })).toBeVisible();
  await shot(page, "01-home");

  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/login/);

  await page.goto("/register");
  await page.getByLabel("Name").fill("Ada Test");
  await page.getByLabel("Email").fill(`e2e-${Date.now()}@example.com`);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.getByRole("heading", { name: "Your stack" })).toBeVisible();
  await expect(page.getByText("Nothing saved yet.")).toBeVisible();

  // Public pages recognise the session instead of asking to sign in again.
  await page.goto("/");
  await expect(page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Open your library" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Sign in" })).toHaveCount(0);
  await page.goto("/login");
  await expect(page).toHaveURL(/\/dashboard/);

  // Feed lives beside the library on the dashboard, and the profile is one click away.
  await expect(page.getByRole("navigation", { name: "Library" }).getByRole("link", { name: "Feed" })).toHaveCount(0);
  await page.getByRole("navigation", { name: "Dashboard views" }).getByRole("link", { name: "Feed" }).click();
  await expect(page).toHaveURL(/\/dashboard\/feed/);
  await expect(page.getByPlaceholder("Search published items")).toBeVisible();
  await page.getByLabel("Account menu").click();
  await page.getByRole("link", { name: "My profile" }).click();
  await expect(page.getByText("This is your profile as others see it.")).toBeVisible();

  // Server-side validation keeps what was typed.
  await page.goto("/bookmarks/new");
  await page.getByLabel("Title").fill("Go blog");
  await page.getByLabel("Address").fill("ftp://go.dev");
  await page.getByRole("button", { name: "Save bookmark" }).click();
  await expect(page.getByText("Enter a full web address", { exact: false })).toBeVisible();
  await expect(page.getByLabel("Title")).toHaveValue("Go blog");
  await page.getByLabel("Address").fill("https://go.dev/blog");
  await page.getByRole("button", { name: "Save bookmark" }).click();
  await expect(page.getByRole("heading", { name: "Go blog" })).toBeVisible();

  await page.goto("/snippets/new");
  await page.getByLabel("Title").fill("Graceful shutdown");
  await page.getByLabel("Language").selectOption("go");
  await page.getByLabel("Code").fill("ctx, stop := signal.NotifyContext(ctx, os.Interrupt)\ndefer stop()");
  await page.getByLabel("Tags").fill("Go, http");
  await page.getByRole("button", { name: "Save snippet" }).click();
  await expect(page.getByRole("heading", { name: "Graceful shutdown" })).toBeVisible();
  await expect(page.locator(".shiki")).toBeVisible();

  const star = page.getByRole("button", { name: /favorites$/ });
  await star.click();
  await expect(star).toHaveAttribute("aria-pressed", "true");
  await expect(star).toBeEnabled();
  await shot(page, "02-snippet");

  await page.goto("/notes/new");
  await page.getByLabel("Title").fill("Fixing a connection leak");
  await page.getByLabel("Note").fill("## Cause\n\nRows were never **closed**.");
  await page.getByRole("button", { name: "Save note" }).click();
  await expect(page.getByRole("heading", { name: "Cause" })).toBeVisible();

  await page.goto("/collections");
  await page.getByLabel("Name").fill("Go Backend");
  await page.getByRole("button", { name: "Create collection" }).click();
  await expect(page.getByRole("link", { name: "Go Backend" })).toBeVisible();

  await page.goto("/snippets");
  await page.getByRole("link", { name: "Graceful shutdown" }).click();
  const membership = page.getByRole("checkbox", { name: "Go Backend" });
  await membership.click();
  await expect(membership).toBeChecked();
  await expect(page.locator("ul[aria-busy=false]")).toBeVisible();

  await page.goto("/search?q=NotifyCon");
  await expect(page.getByRole("link", { name: "Graceful shutdown" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Go blog" })).toHaveCount(0);

  await page.keyboard.press("ControlOrMeta+k");
  await page.getByLabel("Search query").fill("leak");
  await expect(page.getByRole("dialog").getByRole("link", { name: "Fixing a connection leak" })).toBeVisible();
  await page.keyboard.press("Escape");

  await page.goto("/dashboard");
  await expect(page.getByRole("heading", { name: "Recently opened" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Go Backend" })).toBeVisible();
  await shot(page, "03-dashboard");
  await page.getByRole("button", { name: "Dark theme" }).first().click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await shot(page, "04-dashboard-dark");

  await page.setViewportSize({ width: 390, height: 800 });
  await shot(page, "05-mobile");
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
  await page.setViewportSize({ width: 1280, height: 720 });

  // Clean up after ourselves, which also exercises account deletion.
  await page.goto("/settings");
  await page.getByLabel("Confirm with your password").fill(password);
  await page.getByRole("button", { name: "Delete my account and library" }).click();
  await expect(page.getByRole("heading", { name: "Stop losing what you learn." })).toBeVisible();

  expect(problems).toEqual([]);
});
