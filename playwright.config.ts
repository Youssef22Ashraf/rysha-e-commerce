import { defineConfig, devices } from "@playwright/test"

const isCI = Boolean(process.env.CI)
const baseURL = "http://localhost:3100"

/*
 * The dashboard needs PostgreSQL: `pnpm db:start` on your computer, and a service of GitHub in the checks. Its tests use
 * a shop of their own, shop_browser. Without a database only the shop is tested.
 */
try {
  process.loadEnvFile(".env.local")
} catch {
  // Without this file there is no database.
}
for (const name of ["DATABASE_URL", "DATABASE_OWNER_URL"]) {
  const address = process.env[name]
  if (address) process.env[name] = address.replace(/\/[^/]+$/, "/shop_browser")
}
process.env.BETTER_AUTH_URL = baseURL
const hasDashboard = Boolean(process.env.DATABASE_URL)

const dashboard = "dashboard/**"
// What search engines read does not depend on the screen, so one device is enough.
const onlyOnce = ["search-engines.spec.ts", dashboard]

// On a computer the tests use the Chrome that is already installed. CI downloads its own browsers.
const channel = isCI ? undefined : "chrome"

export default defineConfig({
  testDir: "tests/e2e",
  // Beside it are the browsers of the people of the dashboard, which stay there for the next run.
  outputDir: "test-results/failures",
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  // The machines of GitHub have no graphics chip, and WebKit can need 5 seconds there to draw the change of a page.
  expect: { timeout: isCI ? 10_000 : 5_000 },
  reporter: isCI ? [["github"], ["html", { open: "never" }]] : "list",
  use: { baseURL, trace: "on-first-retry" },
  projects: [
    { name: "desktop", testIgnore: dashboard, use: { ...devices["Desktop Chrome"], channel } },
    { name: "phone", testIgnore: onlyOnce, use: { ...devices["Pixel 7"], channel } },
    ...(isCI ? [{ name: "iphone", testIgnore: onlyOnce, use: devices["iPhone 15"] }] : []),
    ...(hasDashboard
      ? [
          {
            name: "dashboard: people",
            testMatch: "dashboard/people-join.ts",
            use: { ...devices["Desktop Chrome"], channel },
          },
          {
            name: "dashboard",
            testMatch: "dashboard/*.spec.ts",
            dependencies: ["dashboard: people"],
            use: { ...devices["Desktop Chrome"], channel },
          },
          {
            name: "dashboard on a phone",
            testMatch: "dashboard/pages.spec.ts",
            dependencies: ["dashboard: people"],
            use: { ...devices["Pixel 7"], channel },
          },
          ...(isCI
            ? [
                {
                  name: "dashboard on an iphone",
                  testMatch: "dashboard/pages.spec.ts",
                  dependencies: ["dashboard: people"],
                  use: devices["iPhone 15"],
                },
              ]
            : []),
        ]
      : []),
  ],
  webServer: { command: "pnpm start --port 3100", url: baseURL, reuseExistingServer: !isCI },
})
