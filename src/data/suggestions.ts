import type { ColorKey } from "@/lib/colors"
import type { EventDraft, Unit } from "@/lib/events"

export type Suggestion = {
  id: string
  emoji: string
  title: string
  unit: Unit
  color: ColorKey
  group: "Upcoming" | "Since"
  /** The date, worked out from `now` for the ones that come round every year. */
  date: (now: Date) => Date
}

/** The next time month/day comes round, at local midnight. */
function nextAnnual(month: number, day: number) {
  return (now: Date) => {
    const thisYear = new Date(now.getFullYear(), month - 1, day)
    return thisYear > now
      ? thisYear
      : new Date(now.getFullYear() + 1, month - 1, day)
  }
}

/** Easter Sunday (Western), by the anonymous Gregorian algorithm. */
export function easter(year: number): Date {
  const a = year % 19
  const b = Math.floor(year / 100)
  const c = year % 100
  const d = Math.floor(b / 4)
  const e = b % 4
  const f = Math.floor((b + 8) / 25)
  const g = Math.floor((b - f + 1) / 3)
  const h = (19 * a + b - d - g + 15) % 30
  const i = Math.floor(c / 4)
  const k = c % 4
  const l = (32 + 2 * e + 2 * i - h - k) % 7
  const m = Math.floor((a + 11 * h + 22 * l) / 451)
  const month = Math.floor((h + l - 7 * m + 114) / 31)
  const day = ((h + l - 7 * m + 114) % 31) + 1
  return new Date(year, month - 1, day)
}

function nextEaster(now: Date): Date {
  const thisYear = easter(now.getFullYear())
  return thisYear > now ? thisYear : easter(now.getFullYear() + 1)
}

function fixed(iso: string) {
  return () => new Date(iso)
}

export const SUGGESTIONS: Suggestion[] = [
  {
    id: "christmas",
    emoji: "🎄",
    title: "Christmas",
    unit: "days",
    color: "coral",
    group: "Upcoming",
    date: nextAnnual(12, 25),
  },
  {
    id: "new-year",
    emoji: "🎆",
    title: "New Year",
    unit: "combined",
    color: "indigo",
    group: "Upcoming",
    date: nextAnnual(1, 1),
  },
  {
    id: "valentines",
    emoji: "💘",
    title: "Valentine’s Day",
    unit: "days",
    color: "pink",
    group: "Upcoming",
    date: nextAnnual(2, 14),
  },
  {
    id: "easter",
    emoji: "🐣",
    title: "Easter",
    unit: "days",
    color: "lime",
    group: "Upcoming",
    date: nextEaster,
  },
  {
    id: "summer",
    emoji: "☀️",
    title: "Summer solstice",
    unit: "weeks",
    color: "amber",
    group: "Upcoming",
    date: nextAnnual(6, 21),
  },
  {
    id: "halloween",
    emoji: "🎃",
    title: "Halloween",
    unit: "days",
    color: "amber",
    group: "Upcoming",
    date: nextAnnual(10, 31),
  },
  {
    id: "bonfire",
    emoji: "🎇",
    title: "Bonfire Night",
    unit: "days",
    color: "violet",
    group: "Upcoming",
    date: nextAnnual(11, 5),
  },
  {
    id: "year-start",
    emoji: "🗓️",
    title: "Start of the year",
    unit: "days",
    color: "slate",
    group: "Since",
    date: (now) => new Date(now.getFullYear(), 0, 1),
  },
  {
    id: "moon",
    emoji: "🌕",
    title: "Moon landing",
    unit: "combined",
    color: "slate",
    group: "Since",
    date: fixed("1969-07-20T20:17:00Z"),
  },
  {
    id: "web",
    emoji: "🌐",
    title: "The Web went public",
    unit: "days",
    color: "sky",
    group: "Since",
    date: fixed("1991-08-06T12:00:00Z"),
  },
  {
    id: "iphone",
    emoji: "📱",
    title: "The first iPhone",
    unit: "years",
    color: "teal",
    group: "Since",
    date: fixed("2007-06-29T18:00:00-07:00"),
  },
  {
    id: "millennium",
    emoji: "🥂",
    title: "The new millennium",
    unit: "weeks",
    color: "violet",
    group: "Since",
    date: fixed("2000-01-01T00:00:00"),
  },
]

export function toDraft(suggestion: Suggestion, now: Date): EventDraft {
  return {
    emoji: suggestion.emoji,
    title: suggestion.title,
    date: suggestion.date(now).toISOString(),
    unit: suggestion.unit,
    color: suggestion.color,
    suggestion: suggestion.id,
  }
}
