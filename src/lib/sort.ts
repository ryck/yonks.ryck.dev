import type { appHotkeys } from "./app-hotkeys"
import { COLORS, type EventColor, isCustomColor } from "./colors"
import { type YonkEvent, sortEvents } from "./events"

/**
 * How the events are ordered: by date (upcoming soonest first, then the past,
 * most recent first), by hand (the order they're kept in, which dragging a
 * card sets), by title, or by tint: the card's colour.
 */
export type SortMode = "date" | "az" | "tint" | "custom"

export const SORT_MODES = [
  { value: "date", label: "Date", hotkey: "sort.date" },
  { value: "az", label: "A–Z", hotkey: "sort.az" },
  { value: "tint", label: "Tint", hotkey: "sort.tint" },
  { value: "custom", label: "Custom", hotkey: "sort.custom" },
] as const satisfies readonly {
  value: SortMode
  label: string
  /** Its shortcut, in app-hotkeys.ts. */
  hotkey: keyof typeof appHotkeys
}[]

/** The names these had before, as they may still be stored. */
const RENAMED: Record<string, SortMode> = { title: "az", colour: "tint" }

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
  if (mode === "az") {
    const collator = new Intl.Collator(locale, {
      sensitivity: "base",
      numeric: true,
    })
    return events.toSorted((a, b) => collator.compare(a.title, b.title))
  }
  const byDate = sortEvents(events, now)
  if (mode === "tint") {
    // Stable, so the events of one colour stay in date order.
    const place = new Map(byDate.map((e) => [e, colourPlace(e.color)]))
    return byDate.toSorted((a, b) => place.get(a)! - place.get(b)!)
  }
  return byDate
}

/** Where the colour wheel starts: just before coral, so pinks end it. */
const WHEEL_START = 15
/** Below this chroma a colour reads as grey. */
const GREY = 0.04

/**
 * A colour's place in the colour order: round the wheel from coral to pink,
 * then the greys, light to dark. Presets go by their first stop, custom
 * colours by their own OKLCH hue, so the two mix where they belong.
 */
export function colourPlace(color: EventColor): number {
  const { l, c, h } = isCustomColor(color)
    ? hexToOklch(color)
    : parseOklch(COLORS[color].from)
  if (c < GREY) return 1000 + (1 - l)
  return (h - WHEEL_START + 360) % 360
}

function parseOklch(css: string) {
  const [l = 0, c = 0, h = 0] = css
    .slice(css.indexOf("(") + 1, css.indexOf(")"))
    .split(/\s+/)
    .map(Number)
  return { l, c, h }
}

/** `#rrggbb` to OKLCH, after Björn Ottosson's OKLab. */
export function hexToOklch(hex: string) {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((i) => {
    const v = Number.parseInt(hex.slice(i, i + 2), 16) / 255
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  })
  const lms = [
    0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b,
    0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b,
    0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b,
  ].map(Math.cbrt)
  const [lc = 0, mc = 0, sc = 0] = lms
  const l = 0.2104542553 * lc + 0.793617785 * mc - 0.0040720468 * sc
  const a = 1.9779984951 * lc - 2.428592205 * mc + 0.4505937099 * sc
  const bb = 0.0259040371 * lc + 0.7827717662 * mc - 0.808675766 * sc
  const h = (Math.atan2(bb, a) * 180) / Math.PI
  return { l, c: Math.hypot(a, bb), h: (h + 360) % 360 }
}

type Listener = () => void
const listeners = new Set<Listener>()
let cache: SortMode | undefined

export function getSortMode(): SortMode {
  if (cache) return cache
  try {
    const stored = localStorage.getItem(KEY)
    const mode = (stored && RENAMED[stored]) ?? stored
    cache = isSortMode(mode) ? mode : "date"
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
