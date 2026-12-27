import { HotkeysProvider } from "@tanstack/react-hotkeys"
import type { HotkeyPlatform } from "@tanstack/react-hotkeys"
import { createContext, useContext } from "react"
import type { ReactNode } from "react"

import { AppCommands } from "@/components/app-commands"
import { useDetectedPlatform } from "@/hooks/use-platform"
import { appHotkeys } from "@/lib/app-hotkeys"

const PlatformContext = createContext<HotkeyPlatform>("mac")

/** The platform shortcut labels are shown for: ⌘ on Macs, Ctrl elsewhere. */
export const usePlatform = () => useContext(PlatformContext)

/**
 * The app's shortcuts, as on ryck.dev: AppCommands has those for every page,
 * and the home page adds search.
 */
export function KeyboardShortcutsProvider({
  children,
}: {
  children: ReactNode
}) {
  const platform = useDetectedPlatform()
  return (
    <PlatformContext value={platform}>
      <HotkeysProvider appHotkeys={appHotkeys} defaultOptions={{ platform }}>
        <AppCommands>{children}</AppCommands>
      </HotkeysProvider>
    </PlatformContext>
  )
}
