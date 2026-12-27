import { fileURLToPath } from "node:url"
import type { StorybookConfig } from "@storybook/tanstack-react"

// As on ryck.dev: the a11y addon fails a story on any violation, and the
// Vitest addon runs every story as a test (pnpm test:stories).
const config: StorybookConfig = {
  stories: ["../src/**/*.stories.@(ts|tsx)"],
  addons: ["@storybook/addon-a11y", "@storybook/addon-vitest"],
  framework: {
    name: "@storybook/tanstack-react",
    // Stories get the parts of the site's Vite setup they need, rather than
    // the app's whole config (see vite.config.ts here)
    options: {
      builder: {
        viteConfigPath: fileURLToPath(
          new URL("./vite.config.ts", import.meta.url)
        ),
      },
    },
  },
  staticDirs: ["../public"],
}

export default config
