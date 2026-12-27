import type { TanStackParameters } from "@storybook/tanstack-react"
import { Outlet } from "@tanstack/react-router"
import type { AnyRoute } from "@tanstack/react-router"
import { MotionConfig } from "motion/react"

import { KeyboardShortcutsProvider } from "../src/components/keyboard-shortcuts"
import { Toaster } from "../src/components/ui/sonner"

/** The root route for a story: the providers from src/routes/__root.tsx. */
function StoryRoot() {
  return (
    <KeyboardShortcutsProvider>
      <MotionConfig reducedMotion="user">
        <Outlet />
      </MotionConfig>
      <Toaster position="bottom-center" />
    </KeyboardShortcutsProvider>
  )
}

/** Every story's router: the app's providers around the story (see preview.tsx). */
export const storyRouter = {
  tanstack: {
    router: {
      routeOverrides: { __root__: { component: StoryRoot } } as Record<
        string,
        unknown
      >,
    },
  },
} as TanStackParameters

/** Renders one of the site's routes, as a whole page (pages bring their own chrome). */
export const page = (route: AnyRoute) =>
  ({ tanstack: { router: { route } } }) as TanStackParameters
