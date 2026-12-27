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
  /**
   * A wall-clock time with no timezone, "2027-05-04T00:00:00", read in the
   * browser's own (see `toLocalIso`): a birthday is the 4th of May wherever
   * it's opened.
   */
  date: string
  unit: Unit
  color: EventColor
  notes?: string
  /** Comes round every year, from `date` on: a birthday, an anniversary. */
  repeat?: "yearly"
  /** Set when added from a suggestion, so it drops out of the list. */
  suggestion?: string
  createdAt: string
}

export type EventDraft = Omit<YonkEvent, "id" | "createdAt">

const pad = (n: number) => String(n).padStart(2, "0")

/** `date` as wall-clock time in this browser's timezone: "2027-05-04T09:30:00". */
export function toLocalIso(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
}

/**
 * A stored date as wall-clock time. Dates saved before this carried a
 * timezone ("…Z"): they become the time they showed in this browser. A bare
 * day gets midnight, as JavaScript would read it as UTC otherwise.
 */
export function localDate(value: string): string {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return `${value}T00:00:00`
  if (/(?:Z|[+-]\d{2}:?\d{2})$/i.test(value)) {
    const date = new Date(value)
    return Number.isNaN(date.getTime()) ? value : toLocalIso(date)
  }
  return value
}

/** An event with its date as wall-clock time. */
export function withLocalDate<T extends { date: string }>(event: T): T {
  const date = localDate(event.date)
  return date === event.date ? event : { ...event, date }
}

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
    (e.repeat === undefined || e.repeat === "yearly") &&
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
    return Array.isArray(data)
      ? data.filter(isYonkEvent).map(withLocalDate)
      : []
  } catch {
    return []
  }
}

/** Local midnight at the start of `date`'s day. */
function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

/**
 * `date`'s anniversary in `year`, at the same time of day. 29 February falls
 * on the 28th in other years.
 */
export function anniversary(date: Date, year: number): Date {
  const lastDay = new Date(year, date.getMonth() + 1, 0).getDate()
  return new Date(
    year,
    date.getMonth(),
    Math.min(date.getDate(), lastDay),
    date.getHours(),
    date.getMinutes()
  )
}

export type Occurrence = {
  /** The date to count to or from: for a yearly event, the next time it comes round. */
  date: Date
  /** Which time round that is, for a yearly event: 70 for a 70th birthday; 0 for the first. */
  nth: number
  /** A yearly event whose day is today. */
  today: boolean
}

/**
 * When an event happens, as of `now`. A one-off is its date. A yearly event
 * is its next anniversary from today on, today included, so it is "today" for
 * the whole of its day before it moves on to next year.
 */
export function occurrence(
  event: Pick<EventDraft, "date" | "repeat">,
  now: Date
): Occurrence {
  const date = new Date(event.date)
  if (event.repeat !== "yearly" || Number.isNaN(date.getTime())) {
    return { date, nth: 0, today: false }
  }
  const today = startOfDay(now)
  let next = date
  if (date < today) {
    for (let year = now.getFullYear(); ; year++) {
      next = anniversary(date, year)
      if (next >= today) break
    }
  }
  return {
    date: next,
    nth: next.getFullYear() - date.getFullYear(),
    today: startOfDay(next).getTime() === today.getTime(),
  }
}

const ordinalRules = new Intl.PluralRules("en-GB", { type: "ordinal" })
const ordinalSuffix: Record<string, string> = {
  one: "st",
  two: "nd",
  few: "rd",
  other: "th",
}

/** 1st, 2nd, 3rd, 11th, 21st… */
export function ordinal(n: number): string {
  return `${n}${ordinalSuffix[ordinalRules.select(n)]}`
}

/**
 * Upcoming first, soonest at the top, with yearly events on their day ahead of
 * them all; then the past, most recent first.
 */
export function sortEvents(events: YonkEvent[], now: Date): YonkEvent[] {
  const t = now.getTime()
  const when = new Map(events.map((e) => [e, occurrence(e, now)]))
  const at = (e: YonkEvent) => when.get(e)?.date.getTime() ?? 0
  const ahead = (e: YonkEvent) => at(e) > t || when.get(e)?.today === true
  const future = events.filter(ahead).toSorted((a, b) => at(a) - at(b))
  const past = events.filter((e) => !ahead(e)).toSorted((a, b) => at(b) - at(a))
  return [...future, ...past]
}
