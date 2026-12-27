import { type EventColor, isEventColor } from "./colors"

export const UNITS = [
  "minutes",
  "hours",
  "days",
  "weeks",
  "months",
  "years",
  "combined",
] as const

export type Unit = (typeof UNITS)[number]

export const UNIT_LABELS: Record<Unit, string> = {
  minutes: "Minutes",
  hours: "Hours",
  days: "Days",
  weeks: "Weeks",
  months: "Months",
  years: "Years",
  combined: "Combined",
}

export type YonkEvent = {
  id: string
  emoji: string
  title: string
  /** ISO 8601, with the time. */
  date: string
  unit: Unit
  color: EventColor
  notes?: string
  /** Set when added from a suggestion, so it drops out of the list. */
  suggestion?: string
  createdAt: string
}

export type EventDraft = Omit<YonkEvent, "id" | "createdAt">

function isString(value: unknown): value is string {
  return typeof value === "string"
}

/** Guards an event's fields, from storage or a share link: anyone can edit them. */
export function isEventDraft(value: unknown): value is EventDraft {
  if (typeof value !== "object" || value === null) return false
  const e = value as Record<string, unknown>
  return (
    isString(e.emoji) &&
    isString(e.title) &&
    isString(e.date) &&
    !Number.isNaN(Date.parse(e.date)) &&
    (UNITS as readonly string[]).includes(e.unit as string) &&
    isEventColor(e.color) &&
    (e.notes === undefined || isString(e.notes)) &&
    (e.suggestion === undefined || isString(e.suggestion))
  )
}

/** Guards what comes back out of storage, which anyone can edit. */
export function isYonkEvent(value: unknown): value is YonkEvent {
  if (!isEventDraft(value)) return false
  const e = value as Record<string, unknown>
  return isString(e.id) && isString(e.createdAt)
}

export function parseEvents(raw: string | null): YonkEvent[] {
  if (!raw) return []
  try {
    const data: unknown = JSON.parse(raw)
    return Array.isArray(data) ? data.filter(isYonkEvent) : []
  } catch {
    return []
  }
}

/** Upcoming first, soonest at the top; then the past, most recent first. */
export function sortEvents(events: YonkEvent[], now: Date): YonkEvent[] {
  const t = now.getTime()
  const future = events
    .filter((e) => Date.parse(e.date) > t)
    .toSorted((a, b) => Date.parse(a.date) - Date.parse(b.date))
  const past = events
    .filter((e) => Date.parse(e.date) <= t)
    .toSorted((a, b) => Date.parse(b.date) - Date.parse(a.date))
  return [...future, ...past]
}
