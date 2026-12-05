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

test("publishing, reading as a guest and forking with credit", async ({ browser }) => {
  const stamp = Date.now();
  const title = `Shared helper ${stamp}`;
  const author = await (await browser.newContext()).newPage();
  const guest = await (await browser.newContext()).newPage();
  const reader = await (await browser.newContext()).newPage();

  await register(author, "Author Test", `author-${stamp}@example.com`);
  await author.goto("/snippets/new");
  await author.getByLabel("Title").fill(title);
  await author.getByLabel("Code").fill("const answer = 42;");
  await author.getByRole("button", { name: "Save snippet" }).click();
  await expect(author.getByText("Only you can see this.")).toBeVisible();

  await guest.goto(`/feed?q=${stamp}`);
  await expect(guest.getByRole("heading", { name: "Nothing matches" })).toBeVisible();

  await author.getByRole("button", { name: "Make public" }).click();
  await author.getByRole("button", { name: "Publish", exact: true }).click();
  await expect(author.getByText("Anyone can read and fork this.")).toBeVisible();

  await guest.goto(`/feed?q=${stamp}&sort=published`);
  await guest.getByRole("link", { name: title }).click();
  await expect(guest.getByRole("link", { name: "Sign in to fork" })).toBeVisible();
  await expect(guest).toHaveTitle(`${title} · Stackbase`);
  const publicUrl = guest.url();

  await register(reader, "Reader Test", `reader-${stamp}@example.com`);
  await reader.goto(publicUrl);
  await reader.getByRole("button", { name: "Fork to my library" }).click();
  await expect(reader).toHaveURL(/\/snippets\/[0-9a-f-]{36}$/);
  await expect(reader.getByText("Forked from")).toBeVisible();
  await expect(reader.getByRole("link", { name: /^@author-test-/ })).toBeVisible();
  await expect(reader.getByText("Only you can see this.")).toBeVisible();
  const forkUrl = reader.url();

  // The credit survives the author leaving.
  await removeAccount(author);
  await reader.goto(forkUrl);
  await expect(reader.getByText("a deleted account")).toBeVisible();
  await removeAccount(reader);
});
