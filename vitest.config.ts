import { fileURLToPath } from "node:url"

import { defineConfig } from "vitest/config"

export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: {
    // Node, not jsdom: the tests cover the reference data, not rendering.
    environment: "node",
    include: ["src/**/*.test.{ts,tsx}"],
    // Explicit imports from "vitest" in every file, as in the sibling sites.
    globals: false,
    // Every test runs twice, in zones on either side of UTC, so nothing
    // that leans on UTC (or on the machine's zone) passes by luck.
    projects: ["Pacific/Auckland", "America/Los_Angeles"].map((zone) => ({
      extends: true,
      test: { name: zone, env: { TZ: zone } },
    })),
  },
})
