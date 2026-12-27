import type { ColorKey } from "@/lib/colors"
import type { EventDraft, Unit } from "@/lib/events"

export type Suggestion = {
  id: string
  emoji: string
  title: string
  unit: Unit
  color: ColorKey
  /**
   * The date, worked out from `now` for the ones that come round. Whether it is
   * still to come, not a field, decides the group it shows in, so a fixed date
   * moves from "Upcoming" to "Since" once it has passed.
   */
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

/** The next day that falls `offset` days from Easter Sunday. */
function nextFromEaster(offset: number) {
  return (now: Date) => {
    for (let year = now.getFullYear(); ; year++) {
      const e = easter(year)
      const date = new Date(year, e.getMonth(), e.getDate() + offset)
      if (date > now) return date
    }
  }
}

/** The next Friday the 13th, at local midnight. */
export function nextFriday13(now: Date): Date {
  for (let i = 0; ; i++) {
    const date = new Date(now.getFullYear(), now.getMonth() + i, 13)
    if (date > now && date.getDay() === 5) return date
  }
}

/** The next Saturday, at local midnight. */
function nextWeekend(now: Date): Date {
  const days = (6 - now.getDay() + 7) % 7 || 7
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() + days)
}

/** The next 29 February. */
export function nextLeapDay(now: Date): Date {
  for (let year = now.getFullYear(); ; year++) {
    const date = new Date(year, 1, 29)
    if (date.getMonth() === 1 && date > now) return date
  }
}

/**
 * The next full moon, counted in mean lunar months from a known one. The real
 * moon runs up to about 14 hours either side; the day is close enough.
 */
export function nextFullMoon(now: Date): Date {
  const known = Date.UTC(2000, 0, 21, 4, 40)
  const month = 29.530_588_853 * 86_400_000
  return new Date(known + Math.ceil((now.getTime() - known) / month) * month)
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
    date: nextAnnual(12, 25),
  },
  {
    id: "new-year",
    emoji: "🎆",
    title: "New Year",
    unit: "combined",
    color: "indigo",
    date: nextAnnual(1, 1),
  },
  {
    id: "valentines",
    emoji: "💘",
    title: "Valentine’s Day",
    unit: "days",
    color: "pink",
    date: nextAnnual(2, 14),
  },
  {
    id: "easter",
    emoji: "🐣",
    title: "Easter",
    unit: "days",
    color: "lime",
    date: nextFromEaster(0),
  },
  {
    id: "summer",
    emoji: "☀️",
    title: "Summer solstice",
    unit: "weeks",
    color: "amber",
    date: nextAnnual(6, 21),
  },
  {
    id: "halloween",
    emoji: "🎃",
    title: "Halloween",
    unit: "days",
    color: "amber",
    date: nextAnnual(10, 31),
  },
  {
    id: "bonfire",
    emoji: "🎇",
    title: "Bonfire Night",
    unit: "days",
    color: "violet",
    date: nextAnnual(11, 5),
  },
  {
    id: "weekend",
    emoji: "🛋️",
    title: "The weekend",
    unit: "hours",
    color: "teal",
    date: nextWeekend,
  },
  {
    id: "full-moon",
    emoji: "🌝",
    title: "Next full moon",
    unit: "days",
    color: "indigo",
    date: nextFullMoon,
  },
  {
    id: "friday-13",
    emoji: "🐈‍⬛",
    title: "Friday the 13th",
    unit: "days",
    color: "slate",
    date: nextFriday13,
  },
  {
    id: "pancake",
    emoji: "🥞",
    title: "Pancake Day",
    unit: "days",
    color: "amber",
    date: nextFromEaster(-47),
  },
  {
    id: "april-fools",
    emoji: "🃏",
    title: "April Fools’ Day",
    unit: "days",
    color: "lime",
    date: nextAnnual(4, 1),
  },
  {
    id: "winter",
    emoji: "❄️",
    title: "Winter solstice",
    unit: "weeks",
    color: "sky",
    date: nextAnnual(12, 21),
  },
  {
    id: "leap-day",
    emoji: "🐸",
    title: "Leap day",
    unit: "combined",
    color: "lime",
    date: nextLeapDay,
  },
  {
    id: "eclipse-2027",
    emoji: "🌘",
    title: "Total solar eclipse",
    unit: "days",
    color: "slate",
    date: fixed("2027-08-02T10:07:00Z"),
  },
  {
    id: "olympics-2028",
    emoji: "🏅",
    title: "LA 2028 Olympics",
    unit: "weeks",
    color: "coral",
    date: fixed("2028-07-14T19:00:00-07:00"),
  },
  {
    id: "y2038",
    emoji: "👾",
    title: "The Year 2038 problem",
    unit: "combined",
    color: "violet",
    date: fixed("2038-01-19T03:14:08Z"),
  },
  {
    id: "halley",
    emoji: "☄️",
    title: "Halley’s Comet returns",
    unit: "years",
    color: "indigo",
    date: fixed("2061-07-28T00:00:00Z"),
  },
  {
    id: "year-start",
    emoji: "🗓️",
    title: "Start of the year",
    unit: "days",
    color: "slate",
    date: (now) => new Date(now.getFullYear(), 0, 1),
  },
  {
    id: "moon",
    emoji: "🌕",
    title: "Moon landing",
    unit: "combined",
    color: "slate",
    date: fixed("1969-07-20T20:17:00Z"),
  },
  {
    id: "web",
    emoji: "🌐",
    title: "The Web went public",
    unit: "days",
    color: "sky",
    date: fixed("1991-08-06T12:00:00Z"),
  },
  {
    id: "iphone",
    emoji: "📱",
    title: "The first iPhone",
    unit: "years",
    color: "teal",
    date: fixed("2007-06-29T18:00:00-07:00"),
  },
  {
    id: "millennium",
    emoji: "🥂",
    title: "The new millennium",
    unit: "weeks",
    color: "violet",
    date: fixed("2000-01-01T00:00:00"),
  },
  {
    id: "flight",
    emoji: "🛩️",
    title: "The first powered flight",
    unit: "years",
    color: "amber",
    date: fixed("1903-12-17T10:35:00-05:00"),
  },
  {
    id: "sputnik",
    emoji: "🛰️",
    title: "Sputnik",
    unit: "combined",
    color: "coral",
    date: fixed("1957-10-04T19:28:34Z"),
  },
  {
    id: "unix",
    emoji: "⌨️",
    title: "The Unix epoch",
    unit: "days",
    color: "teal",
    date: fixed("1970-01-01T00:00:00Z"),
  },
  {
    id: "berlin-wall",
    emoji: "🧱",
    title: "The Berlin Wall fell",
    unit: "combined",
    color: "slate",
    date: fixed("1989-11-09T00:00:00+01:00"),
  },
  {
    id: "wikipedia",
    emoji: "📚",
    title: "Wikipedia",
    unit: "days",
    color: "slate",
    date: fixed("2001-01-15T00:00:00Z"),
  },
  {
    id: "bitcoin",
    emoji: "🪙",
    title: "Bitcoin’s first block",
    unit: "days",
    color: "amber",
    date: fixed("2009-01-03T18:15:05Z"),
  },
  {
    id: "pluto",
    emoji: "🪐",
    title: "New Horizons passed Pluto",
    unit: "weeks",
    color: "sky",
    date: fixed("2015-07-14T11:49:57Z"),
  },
  {
    id: "black-hole",
    emoji: "🕳️",
    title: "The first photo of a black hole",
    unit: "days",
    color: "violet",
    date: fixed("2019-04-10T13:00:00Z"),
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
