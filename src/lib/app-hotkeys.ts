import { defineAppHotkeys } from "@tanstack/react-hotkeys"

/**
 * Every shortcut, in one place, as on ryck.dev: the shortcuts dialog, the
 * command palette and the tooltips read them from here. Pairs of letters, vim
 * style, are an action's initials: N then E for a new event.
 */
export const appHotkeys = defineAppHotkeys({
  "palette.open": {
    hotkey: "Mod+K",
    meta: { name: "Commands", group: "General" },
  },
  "shortcuts.open": {
    hotkey: "?",
    meta: { name: "Keyboard shortcuts", group: "General" },
  },
  "theme.toggle": {
    hotkey: ["T", "T"],
    meta: { name: "Toggle light and dark", group: "General" },
  },
  "events.new": {
    hotkey: ["N", "E"],
    meta: { name: "New event", group: "Events" },
  },
  "events.search": {
    hotkey: "/",
    meta: { name: "Search events", group: "Events" },
  },
  "nav.suggestions": {
    hotkey: ["V", "S"],
    meta: { name: "View suggestions", group: "Events" },
  },
  "sort.date": {
    hotkey: ["S", "D"],
    meta: { name: "Sort by date", group: "Sort" },
  },
  "sort.az": {
    hotkey: ["S", "A"],
    meta: { name: "Sort A–Z", group: "Sort" },
  },
  "sort.tint": {
    hotkey: ["S", "T"],
    meta: { name: "Sort by tint", group: "Sort" },
  },
  "sort.custom": {
    hotkey: ["S", "C"],
    meta: { name: "Sort in your own order", group: "Sort" },
  },
  "events.import": {
    hotkey: ["I", "E"],
    meta: { name: "Import events", group: "Backup" },
  },
  "events.export": {
    hotkey: ["E", "E"],
    meta: { name: "Export events", group: "Backup" },
  },
})

declare module "@tanstack/react-hotkeys" {
  interface Register {
    appHotkeys: typeof appHotkeys
  }
}
