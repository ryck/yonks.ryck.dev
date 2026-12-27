import { type EventDraft, type YonkEvent, parseEvents } from "./events"

/**
 * The events, kept in `sessionStorage` and nowhere else: they last as long as
 * the tab, and nothing leaves the browser.
 */
const KEY = "yonks:events"

type Listener = () => void

const listeners = new Set<Listener>()
let cache: YonkEvent[] | undefined

function read(): YonkEvent[] {
  try {
    return parseEvents(sessionStorage.getItem(KEY))
  } catch {
    // Storage blocked: keep the events in memory for this page instead.
    return []
  }
}

function write(events: YonkEvent[]) {
  cache = events
  try {
    sessionStorage.setItem(KEY, JSON.stringify(events))
  } catch {
    // As above.
  }
  for (const listener of listeners) listener()
}

export function getEvents(): YonkEvent[] {
  cache ??= read()
  return cache
}

export function subscribe(listener: Listener): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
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
  write([...getEvents(), event])
  return event
}

export function updateEvent(id: string, draft: EventDraft) {
  const events = getEvents()
  const i = events.findIndex((e) => e.id === id)
  if (i !== -1) write(events.with(i, { ...events[i], ...draft }))
}

export function removeEvent(id: string) {
  write(getEvents().filter((e) => e.id !== id))
}
