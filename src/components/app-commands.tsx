import {
  useAppHotkeyList,
  useAppHotkeys,
  useHotkey,
} from "@tanstack/react-hotkeys"
import { useLocation, useNavigate } from "@tanstack/react-router"
import { createContext, useContext, useMemo, useState } from "react"
import type { ReactNode } from "react"

import { toggleTheme } from "@/components/theme-toggle"
import { exportEvents, useImport } from "@/components/yonks/backup-actions"
import { CommandPalette } from "@/components/yonks/command-palette"
import { ShortcutsDialog } from "@/components/yonks/shortcuts-dialog"
import { useEvents } from "@/hooks/use-events"
import { request } from "@/lib/page-requests"
import { type SortMode, setSortMode } from "@/lib/sort"

const AppCommandsContext = createContext({ openShortcuts: () => {} })

/** Opens the shortcuts dialog, from a menu. */
export const useAppCommands = () => useContext(AppCommandsContext)

/**
 * The shortcuts, the command palette and the shortcuts dialog, on every page.
 * New event, away from home, goes home and opens there; search works where
 * the home page has its search box.
 */
export function AppCommands({ children }: { children: ReactNode }) {
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [shortcutsOpen, setShortcutsOpen] = useState(false)
  const navigate = useNavigate()
  const home = useLocation({ select: (l) => l.pathname === "/" })
  const events = useEvents()
  const hasEvents = (events?.length ?? 0) > 0
  const picker = useImport()

  function newEvent() {
    request("new")
    if (!home) void navigate({ to: "/" })
  }

  const commands = useMemo(
    () => ({ openShortcuts: () => setShortcutsOpen(true) }),
    []
  )

  const hotkeys = useAppHotkeys()
  useHotkey(hotkeys["palette.open"], () => setPaletteOpen((open) => !open))
  useHotkey(hotkeys["shortcuts.open"], () => setShortcutsOpen(true))
  useHotkey(hotkeys["theme.toggle"], toggleTheme)
  useHotkey(
    hotkeys["nav.suggestions"],
    () => void navigate({ to: "/suggestions" })
  )
  useHotkey(hotkeys["events.new"], newEvent)
  useHotkey(hotkeys["events.import"], picker.open)
  useHotkey(hotkeys["events.export"], exportEvents, { enabled: hasEvents })

  // S then D, A, T or C: the sort orders, once there are two events to sort.
  // Away from home, they sort and go there.
  const canSort = (events?.length ?? 0) > 1
  function sortBy(mode: SortMode) {
    setSortMode(mode)
    if (!home) void navigate({ to: "/" })
  }
  useHotkey(hotkeys["sort.date"], () => sortBy("date"), { enabled: canSort })
  useHotkey(hotkeys["sort.az"], () => sortBy("az"), { enabled: canSort })
  useHotkey(hotkeys["sort.tint"], () => sortBy("tint"), { enabled: canSort })
  useHotkey(hotkeys["sort.custom"], () => sortBy("custom"), {
    enabled: canSort,
  })

  // The home page registers the search shortcut when it has a search box.
  // Suspended counts: the palette, while open, suspends the page's shortcuts.
  const searchable = useAppHotkeyList().some(
    (item) =>
      item.appHotkey.id === "events.search" &&
      (item.status === "active" || item.status === "suspended")
  )

  return (
    <AppCommandsContext value={commands}>
      {children}
      {picker.input}
      <ShortcutsDialog open={shortcutsOpen} onOpenChange={setShortcutsOpen} />
      <CommandPalette
        open={paletteOpen}
        onOpenChange={setPaletteOpen}
        onNew={newEvent}
        onSearch={searchable ? () => request("search") : undefined}
        onShortcuts={() => setShortcutsOpen(true)}
        onImport={picker.open}
        onSort={canSort ? sortBy : undefined}
        canExport={hasEvents}
      />
    </AppCommandsContext>
  )
}
