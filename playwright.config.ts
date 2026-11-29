import { defineConfig, devices } from "@playwright/test"

const PORT = 3210

/**
 * End-to-end tests against the static export, served under the basePath.
 * Run `npm run build` first. Uses the installed Google Chrome; set PW_CHANNEL=chromium
 * to use Playwright's own browser instead (`npx playwright install chromium`).
 */
export default defineConfig({
  testDir: "e2e",
  testMatch: "**/*.e2e.ts",
  fullyParallel: true,
  reporter: "list",
  use: {
    baseURL: `http://127.0.0.1:${PORT}/betriebskosten/`,
    channel: process.env.PW_CHANNEL === "chromium" ? undefined : "chrome",
    trace: "retain-on-failure",
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 860 } } },
    { name: "phone", use: { ...devices["Pixel 7"], viewport: { width: 390, height: 844 } } },
  ],
  webServer: {
    command: `node e2e/serve.mjs ${PORT}`,
    url: `http://127.0.0.1:${PORT}/betriebskosten/`,
    reuseExistingServer: false,
  },
})
