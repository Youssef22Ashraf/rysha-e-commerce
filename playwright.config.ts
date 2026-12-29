import { defineConfig, devices } from "@playwright/test"

const isCI = Boolean(process.env.CI)
const baseURL = "http://localhost:3100"

// What search engines read does not depend on the screen, so one device is enough.
const testIgnore = "search-engines.spec.ts"

// On a computer the tests use the Chrome that is already installed. CI downloads its own browsers.
const channel = isCI ? undefined : "chrome"

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  // The machines of GitHub have no graphics chip, and WebKit can need 5 seconds there to draw the change of a page.
  expect: { timeout: isCI ? 10_000 : 5_000 },
  reporter: isCI ? [["github"], ["html", { open: "never" }]] : "list",
  use: { baseURL, trace: "on-first-retry" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], channel } },
    { name: "phone", testIgnore, use: { ...devices["Pixel 7"], channel } },
    ...(isCI ? [{ name: "iphone", testIgnore, use: devices["iPhone 15"] }] : []),
  ],
  webServer: { command: "pnpm start --port 3100", url: baseURL, reuseExistingServer: !isCI },
})
