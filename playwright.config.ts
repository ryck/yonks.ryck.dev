import { defineConfig, devices } from "@playwright/test"

/**
 * End-to-end tests against the production build, served by `vite preview`:
 * the prerendered HTML, hydration and the service worker as they ship.
 * Build first: `pnpm build && pnpm test:e2e`.
 */
export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: "http://localhost:4799",
    trace: "retain-on-failure",
  },
  // In zones either side of UTC, so dates must follow the browser's.
  projects: [
    {
      name: "desktop",
      use: { ...devices["Desktop Chrome"], timezoneId: "Pacific/Auckland" },
    },
    {
      name: "mobile",
      use: { ...devices["Pixel 7"], timezoneId: "America/Los_Angeles" },
    },
  ],
  webServer: {
    command: "pnpm preview --port 4799 --strictPort",
    url: "http://localhost:4799",
    reuseExistingServer: !process.env.CI,
  },
})
