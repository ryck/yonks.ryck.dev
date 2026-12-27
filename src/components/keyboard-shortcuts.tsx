import { useNavigate } from "@tanstack/react-router"
import {
  HotkeysProvider,
  useAppHotkeys,
  useHotkey,
} from "@tanstack/react-hotkeys"
import type { HotkeyPlatform } from "@tanstack/react-hotkeys"
import { createContext, useContext } from "react"
import type { ReactNode } from "react"

import { toggleTheme } from "@/components/theme-toggle"
import { useDetectedPlatform } from "@/hooks/use-platform"
import { appHotkeys } from "@/lib/app-hotkeys"

const PlatformContext = createContext<HotkeyPlatform>("mac")

/** The platform shortcut labels are shown for: ⌘ on Macs, Ctrl elsewhere. */
export const usePlatform = () => useContext(PlatformContext)

/**
 * The app's shortcuts, as on ryck.dev. Those that work on every page are
 * here; the home page adds its own (new, search, import, export, commands).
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
        <GlobalHotkeys />
        {children}
      </HotkeysProvider>
    </PlatformContext>
  )
}

function GlobalHotkeys() {
  const navigate = useNavigate()
  const hotkeys = useAppHotkeys()
  useHotkey(hotkeys["theme.toggle"], toggleTheme)
  useHotkey(
    hotkeys["nav.suggestions"],
    () => void navigate({ to: "/suggestions" })
  )
  return null
}
