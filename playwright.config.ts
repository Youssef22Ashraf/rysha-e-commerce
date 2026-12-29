import { defineConfig, devices } from "@playwright/test"

const isCI = Boolean(process.env.CI)
const baseURL = "http://localhost:3100"

// On a computer the tests use the Chrome that is already installed. CI downloads its own browsers.
const channel = isCI ? undefined : "chrome"

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  reporter: isCI ? [["github"], ["html", { open: "never" }]] : "list",
  use: { baseURL, trace: "on-first-retry" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], channel } },
    { name: "phone", use: { ...devices["Pixel 7"], channel } },
    ...(isCI ? [{ name: "iphone", use: devices["iPhone 15"] }] : []),
  ],
  webServer: { command: "pnpm start --port 3100", url: baseURL, reuseExistingServer: !isCI },
})
