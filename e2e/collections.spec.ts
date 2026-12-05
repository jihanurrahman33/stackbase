import { expect, test, type Page } from "@playwright/test";

const password = "long-enough-password";

async function register(page: Page, name: string, email: string) {
  await page.goto("/register");
  await page.getByLabel("Name").fill(name);
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.getByRole("heading", { name: "Your stack" })).toBeVisible();
}

async function removeAccount(page: Page) {
  await page.goto("/settings");
  await page.getByLabel("Confirm with your password").fill(password);
  await page.getByRole("button", { name: "Delete my account and library" }).click();
  await expect(page.getByRole("heading", { name: "Stop losing what you learn." })).toBeVisible();
}

test("sharing a whole collection and forking it", async ({ browser }) => {
  const stamp = Date.now();
  const name = `Shared set ${stamp}`;
  const title = `Inside the set ${stamp}`;
  const curator = await (await browser.newContext()).newPage();
  const forker = await (await browser.newContext()).newPage();

  await register(curator, "Curator Test", `curator-${stamp}@example.com`);
  await curator.goto("/collections");
  await curator.getByLabel("Name").fill(name);
  await curator.getByRole("button", { name: "Create collection" }).click();
  await expect(curator.getByRole("link", { name })).toBeVisible();

  await curator.goto("/snippets/new");
  await curator.getByLabel("Title").fill(title);
  await curator.getByLabel("Code").fill("const shared = true;");
  await curator.getByRole("button", { name: "Save snippet" }).click();
  const membership = curator.getByRole("checkbox", { name });
  await membership.click();
  await expect(membership).toBeChecked();
  await expect(curator.locator("ul[aria-busy=false]")).toBeVisible();

  await curator.goto("/collections");
  await curator.getByRole("link", { name }).click();
  await curator.getByRole("button", { name: "Share collection" }).click();
  await curator.getByRole("button", { name: "Publish", exact: true }).click();
  await expect(curator.getByText("Anyone can read and fork it.")).toBeVisible();

  await register(forker, "Forker Test", `forker-${stamp}@example.com`);
  await forker.goto(`/feed/collections?q=${stamp}`);
  await forker.getByRole("link", { name }).click();
  await expect(forker.getByRole("link", { name: title })).toBeVisible();
  await forker.getByRole("button", { name: "Fork collection" }).click();
  await expect(forker).toHaveURL(/\/collections\/[0-9a-f-]{36}$/);
  await expect(forker.getByText("Private collection.")).toBeVisible();
  await expect(forker.getByText("Forked from").first()).toBeVisible();
  // The copy is listed here; its credit links to the original by the same name.
  await expect(forker.getByRole("heading", { name: title })).toBeVisible();

  await removeAccount(curator);
  await removeAccount(forker);
});
