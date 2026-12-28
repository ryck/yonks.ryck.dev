import { type YonkEvent, sortEvents } from "./events"

/**
 * How the events are ordered: by date (upcoming soonest first, then the past,
 * most recent first), by hand (the order they're kept in, which dragging a
 * card sets), or by title.
 */
export type SortMode = "date" | "custom" | "title"

export const SORT_MODES: { value: SortMode; label: string }[] = [
  { value: "date", label: "By date" },
  { value: "custom", label: "Custom" },
  { value: "title", label: "A–Z" },
]

const KEY = "yonks:sort"

export function isSortMode(value: unknown): value is SortMode {
  return SORT_MODES.some((m) => m.value === value)
}

/** The events in the given order. */
export function arrange(
  events: YonkEvent[],
  mode: SortMode,
  now: Date,
  locale = "en-GB"
): YonkEvent[] {
  if (mode === "custom") return events
  if (mode === "title") {
    const collator = new Intl.Collator(locale, {
      sensitivity: "base",
      numeric: true,
    })
    return events.toSorted((a, b) => collator.compare(a.title, b.title))
  }
  return sortEvents(events, now)
}

type Listener = () => void
const listeners = new Set<Listener>()
let cache: SortMode | undefined

export function getSortMode(): SortMode {
  if (cache) return cache
  try {
    const stored = localStorage.getItem(KEY)
    cache = isSortMode(stored) ? stored : "date"
  } catch {
    cache = "date"
  }
  return cache
}

export function setSortMode(mode: SortMode) {
  cache = mode
  try {
    localStorage.setItem(KEY, mode)
  } catch {
    // Storage blocked: this page remembers it instead.
  }
  for (const listener of listeners) listener()
}

/** Another tab's choice: re-read. */
function onStorage(event: StorageEvent) {
  if (event.key !== KEY && event.key !== null) return
  cache = undefined
  for (const listener of listeners) listener()
}

export function subscribeSortMode(listener: Listener): () => void {
  if (listeners.size === 0) window.addEventListener("storage", onStorage)
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
    if (listeners.size === 0) window.removeEventListener("storage", onStorage)
  }
}
