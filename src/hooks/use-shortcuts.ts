import { useEffect, useEffectEvent } from "react"

/** Keys, as `KeyboardEvent.key`, to what they do. Letters match either case. */
export type Shortcuts = Record<string, () => void>

/** Typing somewhere: a key there is text, not a shortcut. */
function isEditable(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  return (
    target.isContentEditable ||
    target.closest("input, textarea, select, [contenteditable]") !== null
  )
}

/** A dialog, menu or popover is open, and has the keyboard. */
function isLayerOpen(): boolean {
  return (
    document.querySelector(
      '[role="dialog"], [role="alertdialog"], [role="menu"], [role="listbox"]'
    ) !== null
  )
}

/**
 * Single-key shortcuts for the page: ignored while typing, while a dialog or
 * menu is open, and with Ctrl, ⌘ or Alt held, so the browser's own still work.
 */
export function useShortcuts(shortcuts: Shortcuts) {
  // Sees the latest handlers, without re-adding the listener every render.
  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (event.defaultPrevented || event.repeat) return
    if (event.ctrlKey || event.metaKey || event.altKey) return
    if (isEditable(event.target) || isLayerOpen()) return
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key
    const run = shortcuts[key]
    if (!run) return
    event.preventDefault()
    run()
  })

  useEffect(() => {
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [])
}
