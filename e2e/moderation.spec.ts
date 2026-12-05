import { execFileSync } from "node:child_process";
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

test("a reader reports an item and a moderator takes it down", async ({ browser }) => {
  // Granting the role needs direct database access.
  test.skip(Boolean(process.env.E2E_BASE_URL), "runs only against a local build");
  const stamp = Date.now();
  const title = `Dubious offer ${stamp}`;
  const author = await (await browser.newContext()).newPage();
  const reader = await (await browser.newContext()).newPage();
  const moderator = await (await browser.newContext()).newPage();

  await register(author, "Offender Test", `offender-${stamp}@example.com`);
  await author.goto("/notes/new");
  await author.getByLabel("Title").fill(title);
  await author.getByLabel("Note").fill("Buy now");
  await author.getByRole("button", { name: "Save note" }).click();
  await author.getByRole("button", { name: "Make public" }).click();
  await author.getByRole("button", { name: "Publish", exact: true }).click();
  await expect(author.getByText("Anyone can read and fork this.")).toBeVisible();
  const ownUrl = author.url();
  const publicPath = `/feed/${ownUrl.split("/").pop()}`;

  await register(reader, "Reader Test", `reporter-${stamp}@example.com`);
  await reader.goto("/moderation");
  await expect(reader.getByRole("heading", { name: "This page is not in the stack" })).toBeVisible();
  await reader.goto(publicPath);
  await reader.getByText("Report this item").click();
  await reader.getByLabel("Reason").selectOption("spam");
  await reader.getByRole("button", { name: "Send report" }).click();
  await expect(reader.getByText("A moderator will look at it.", { exact: false })).toBeVisible();

  const moderatorEmail = `moderator-${stamp}@example.com`;
  await register(moderator, "Moderator Test", moderatorEmail);
  execFileSync("go", ["run", "./cmd/role", "-email", moderatorEmail, "-role", "moderator"], { stdio: "inherit" });
  await moderator.reload();
  await moderator.getByLabel("Account menu").click();
  await moderator.getByRole("link", { name: "Moderation" }).click();
  const entry = moderator.getByRole("listitem").filter({ has: moderator.getByRole("heading", { name: title }) });
  await entry.getByRole("button", { name: "Take down" }).click();
  await entry.getByRole("dialog").getByRole("button", { name: "Take down" }).click();
  await expect(entry).toHaveCount(0);

  await reader.goto(publicPath);
  await expect(reader.getByRole("link", { name: title })).toHaveCount(0);
  await expect(reader.getByRole("heading", { name: title })).toHaveCount(0);
  await author.goto(ownUrl);
  await expect(author.getByText("Removed from public view by a moderator.")).toBeVisible();
  await expect(author.getByRole("button", { name: "Make public" })).toHaveCount(0);

  for (const page of [author, reader, moderator]) await removeAccount(page);
});
