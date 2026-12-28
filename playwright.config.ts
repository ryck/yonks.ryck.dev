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
    baseURL: "http://127.0.0.1:4799",
    trace: "retain-on-failure",
  },
  // In zones either side of UTC, so dates must follow the browser's. In
  // British English, which the tests read; locale.spec.ts tries others.
  projects: [
    {
      name: "desktop",
      use: {
        ...devices["Desktop Chrome"],
        timezoneId: "Pacific/Auckland",
        locale: "en-GB",
      },
    },
    {
      name: "mobile",
      use: {
        ...devices["Pixel 7"],
        timezoneId: "America/Los_Angeles",
        locale: "en-GB",
      },
    },
  ],
  webServer: {
    command: "pnpm preview --port 4799 --strictPort",
    url: "http://127.0.0.1:4799",
    reuseExistingServer: !process.env.CI,
  },
})
