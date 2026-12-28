import { type EventDraft, type YonkEvent, parseEvents } from "./events"

/**
 * The events, kept in `localStorage` and nowhere else: they stay in this
 * browser between visits, and nothing leaves it.
 */
const KEY = "yonks:events"

/**
 * Runs in <head>, before the page paints: marks <html> with
 * `data-has-events` when storage holds any. The prerendered first-visit
 * content (the introduction and the suggestions, there for crawlers) hides
 * under it, so someone with events never sees it flash up and away.
 */
export const hasEventsScript = `(function(){try{var e=JSON.parse(localStorage.getItem(${JSON.stringify(KEY)})||"[]");if(Array.isArray(e)&&e.length)document.documentElement.setAttribute("data-has-events","")}catch(e){}})()`

type Listener = () => void

const listeners = new Set<Listener>()
let cache: YonkEvent[] | undefined

function read(): YonkEvent[] {
  try {
    return parseEvents(localStorage.getItem(KEY))
  } catch {
    // Storage blocked: keep the events in memory for this page instead.
    return []
  }
}

function write(events: YonkEvent[]) {
  cache = events
  try {
    localStorage.setItem(KEY, JSON.stringify(events))
  } catch {
    // As above.
  }
  for (const listener of listeners) listener()
}

export function getEvents(): YonkEvent[] {
  cache ??= read()
  return cache
}

/** Another tab's write: drop this tab's copy and re-read. */
function onStorage(event: StorageEvent) {
  if (event.key !== KEY && event.key !== null) return
  cache = undefined
  for (const listener of listeners) listener()
}

export function subscribe(listener: Listener): () => void {
  if (listeners.size === 0) window.addEventListener("storage", onStorage)
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
    if (listeners.size === 0) window.removeEventListener("storage", onStorage)
  }
}

function newId(): string {
  return crypto.randomUUID()
}

export function addEvent(draft: EventDraft): YonkEvent {
  const event: YonkEvent = {
    ...draft,
    id: newId(),
    createdAt: new Date().toISOString(),
  }
  // First, so it's at the top of a custom order too.
  write([event, ...getEvents()])
  return event
}

export function updateEvent(id: string, draft: EventDraft) {
  const events = getEvents()
  const i = events.findIndex((e) => e.id === id)
  if (i !== -1) write(events.with(i, { ...events[i], ...draft }))
}

/**
 * Puts the events in the order of `ids`: the custom order, set by dragging.
 * Events it leaves out keep their places after it, so a reorder of a
 * filtered list loses nothing.
 */
export function reorderEvents(ids: readonly string[]) {
  const events = getEvents()
  const byId = new Map(events.map((e) => [e.id, e]))
  const listed = ids.flatMap((id) => byId.get(id) ?? [])
  const rest = events.filter((e) => !ids.includes(e.id))
  write([...listed, ...rest])
}

export type Removed = { event: YonkEvent; index: number }

/** Deletes an event, and returns it with its place, for `restoreEvent`. */
export function removeEvent(id: string): Removed | null {
  const events = getEvents()
  const index = events.findIndex((e) => e.id === id)
  const event = events[index]
  if (!event) return null
  write(events.toSpliced(index, 1))
  return { event, index }
}

/** Puts a deleted event back where it was, unless it's back already. */
export function restoreEvent({ event, index }: Removed) {
  const events = getEvents()
  if (events.some((e) => e.id === event.id)) return
  write(events.toSpliced(Math.min(index, events.length), 0, event))
}

/**
 * Adds events from a backup. One with the id of an event already here
 * replaces it, so importing the same backup twice changes nothing.
 */
export function importEvents(incoming: YonkEvent[]): {
  added: number
  replaced: number
} {
  const byId = new Map(getEvents().map((e) => [e.id, e]))
  let replaced = 0
  for (const event of incoming) {
    if (byId.has(event.id)) replaced++
    byId.set(event.id, event)
  }
  write([...byId.values()])
  return { added: incoming.length - replaced, replaced }
}
