import type { Decorator, Preview } from "@storybook/tanstack-react"
import { MotionConfig } from "motion/react"

// oxlint-disable-next-line import/no-unassigned-import -- the site's styles
import "../src/styles/globals.css"

/** The toolbar's theme, applied as the site's theme script does. */
const withTheme: Decorator = (Story, { globals }) => {
  document.documentElement.classList.toggle("dark", globals.theme === "dark")
  return (
    <MotionConfig reducedMotion="user">
      <Story />
    </MotionConfig>
  )
}

const preview: Preview = {
  decorators: [withTheme],
  globalTypes: {
    theme: {
      description: "Site theme",
      toolbar: {
        title: "Theme",
        icon: "mirror",
        items: [
          { value: "light", title: "Light", icon: "sun" },
          { value: "dark", title: "Dark", icon: "moon" },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { theme: "light" },
  parameters: {
    layout: "centered",
    a11y: {
      // Any violation fails the story's test (pnpm test:stories)
      test: "error",
    },
  },
}

export default preview
