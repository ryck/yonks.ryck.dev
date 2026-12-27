import { fileURLToPath } from "node:url"

import { storybookTest } from "@storybook/addon-vitest/vitest-plugin"
import { playwright } from "@vitest/browser-playwright"
import { defineConfig } from "vitest/config"

const alias = { "@": fileURLToPath(new URL("./src", import.meta.url)) }

// Unit tests run in Node, twice, in zones on either side of UTC, so nothing
// that leans on UTC (or on the machine's zone) passes by luck. Story tests
// render every Storybook story in Chromium, running its play steps and an
// accessibility check. Browser tests against the built site are in
// tests/e2e/ and run with Playwright.
export default defineConfig({
  test: {
    projects: [
      ...["Pacific/Auckland", "America/Los_Angeles"].map((zone) => ({
        resolve: { alias },
        test: {
          name: zone,
          environment: "node",
          include: ["src/**/*.test.{ts,tsx}"],
          // Explicit imports from "vitest" in every file, as in the sibling sites.
          globals: false,
          env: { TZ: zone },
        },
      })),
      {
        // Storybook's Vite setup, as Storybook itself uses
        extends: "./.storybook/vite.config.ts",
        plugins: [
          storybookTest({
            configDir: fileURLToPath(new URL(".storybook", import.meta.url)),
            // `pnpm storybook`'s port, for the failure links
            storybookUrl: "http://localhost:6007",
          }),
        ],
        test: {
          name: "storybook",
          browser: {
            enabled: true,
            headless: true,
            provider: playwright(),
            instances: [{ browser: "chromium" }],
          },
        },
      },
    ],
  },
})
