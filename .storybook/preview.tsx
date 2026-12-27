import type { Decorator, Preview } from "@storybook/tanstack-react"

import { getEvents, removeEvent } from "../src/lib/store"
import { storyRouter } from "./router"
// oxlint-disable-next-line import/no-unassigned-import -- the site's styles
import "../src/styles/globals.css"

/** The toolbar's theme, applied as the site's theme script does. */
const withTheme: Decorator = (Story, { globals }) => {
  document.documentElement.classList.toggle("dark", globals.theme === "dark")
  return <Story />
}

const preview: Preview = {
  // Every story starts with no events: empty storage, and an empty store.
  beforeEach() {
    for (const event of getEvents()) removeEvent(event.id)
    localStorage.clear()
  },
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
    ...storyRouter,
    layout: "centered",
    a11y: {
      // Any violation fails the story's test (pnpm test:stories)
      test: "error",
    },
  },
}

export default preview
