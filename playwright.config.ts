import { defineConfig, devices } from "@playwright/test";

/** Run against any deployment with E2E_BASE_URL; defaults to a local `pnpm start`. */
export default defineConfig({
  testDir: "./e2e",
  // The long library flow runs far from the database on developer machines.
  timeout: 180_000,
  expect: { timeout: 15_000 },
  // Flows share one database and one server; running them in turn keeps timings honest.
  workers: 1,
  // Starts the production build unless a deployment URL is given.
  webServer: process.env.E2E_BASE_URL
    ? undefined
    : { command: "pnpm start -p 3123", url: "http://localhost:3123", env: { PORT: "3123" }, reuseExistingServer: !process.env.CI },
  use: {
    baseURL: process.env.E2E_BASE_URL ?? "http://localhost:3123",
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
});
