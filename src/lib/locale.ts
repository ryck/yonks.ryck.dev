import { useSyncExternalStore } from "react"

/**
 * The browser's conventions for dates and times: the first day of the week
 * and the 12 or 24-hour clock. The site's text is English, so dates are
 * written in English, in the browser's own English if it has one (en-US:
 * "Sat, Mar 1"), or else British English ("Sat 1 Mar"), and the clock and the
 * week follow the browser's language and region whatever it is.
 */

/** 0 for Sunday to 6 for Saturday, as date-fns and react-day-picker count. */
export type WeekDay = 0 | 1 | 2 | 3 | 4 | 5 | 6
export type HourCycle = 12 | 24

export type Conventions = {
  /** The locale dates are written in: always an English one. */
  display: string
  /** The browser's own, for numbers: 1,500 or 1.500 or 1 500. */
  numbers: string
  weekStartsOn: WeekDay
  hourCycle: HourCycle
}

/** What the prerendered page assumes, until the browser's are known. */
export const DEFAULT_CONVENTIONS: Conventions = {
  display: "en-GB",
  numbers: "en-GB",
  weekStartsOn: 1,
  hourCycle: 24,
}

/* Regions whose week starts on a Sunday or a Saturday, after CLDR, for
   browsers without Intl.Locale's week info (Firefox): everywhere else, Monday. */
const SUNDAY = new Set(
  "AG AS BD BR BS BT BW BZ CA CN CO DM DO ET GT GU HK HN ID IL IN JM JP KE KH KR LA MH MM MO MT MX MZ NI NP PA PE PH PK PR PT PY SA SG SV TH TT TW UM US VE VI WS YE ZA ZW".split(
    " "
  )
)
const SATURDAY = new Set("AF BH DJ DZ EG IQ IR JO KW LY OM QA SD SY".split(" "))

type WeekInfo = { firstDay: number }
type LocaleWithWeek = Intl.Locale & {
  getWeekInfo?: () => WeekInfo
  weekInfo?: WeekInfo
}

function locale(tag: string): Intl.Locale {
  try {
    return new Intl.Locale(tag)
  } catch {
    return new Intl.Locale("en-GB")
  }
}

export function weekStartsOn(tag: string): WeekDay {
  const l = locale(tag) as LocaleWithWeek
  const info = l.getWeekInfo?.() ?? l.weekInfo
  // Intl counts 1 for Monday to 7 for Sunday.
  if (info) return (info.firstDay % 7) as WeekDay
  const region = l.maximize().region ?? ""
  if (SUNDAY.has(region)) return 0
  if (SATURDAY.has(region)) return 6
  return 1
}

export function hourCycle(tag: string): HourCycle {
  const { hourCycle: cycle } = new Intl.DateTimeFormat(locale(tag).baseName, {
    hour: "numeric",
  }).resolvedOptions()
  return cycle === "h11" || cycle === "h12" ? 12 : 24
}

/** The browser's locale when it's English, else British English. */
export function displayLocale(tag: string): string {
  const l = locale(tag)
  return l.language === "en" ? l.baseName : "en-GB"
}

export function conventions(tag: string): Conventions {
  return {
    display: displayLocale(tag),
    numbers: locale(tag).baseName,
    weekStartsOn: weekStartsOn(tag),
    hourCycle: hourCycle(tag),
  }
}

/**
 * The locale the browser formats dates in, from its regional settings: not
 * `navigator.languages`, the languages it asks sites for, which can differ.
 * Chrome can ask for American English while set to British formats.
 */
export function formattingLocale(): string {
  return new Intl.DateTimeFormat().resolvedOptions().locale
}

let cached: Conventions | undefined
function browserConventions(): Conventions {
  cached ??= conventions(formattingLocale())
  return cached
}

const subscribe = () => () => {}

/**
 * The browser's conventions; the defaults in the prerendered HTML and while
 * hydrating, so the two match, then the browser's.
 */
export function useConventions(): Conventions {
  return useSyncExternalStore(
    subscribe,
    browserConventions,
    () => DEFAULT_CONVENTIONS
  )
}

/** Formats for the dates and times people read, in the given conventions. */
export function dateFormats({
  display,
  numbers,
  hourCycle: cycle,
}: Conventions) {
  const hour12 = cycle === 12
  return {
    /**
     * Counts and milestones, grouped the browser's way: "1,500", "1.500",
     * "1 500". In Latin digits, as the words around them are English.
     */
    number: new Intl.NumberFormat(numbers, { numberingSystem: "latn" }),
    /** "Sat 1 Mar 2027" or "Sat, Mar 1, 2027". */
    date: new Intl.DateTimeFormat(display, {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
    }),
    /** "4 May 1956": a yearly event's first date. */
    short: new Intl.DateTimeFormat(display, {
      day: "numeric",
      month: "short",
      year: "numeric",
    }),
    /** "4 May 2027": the dialog's date button. */
    long: new Intl.DateTimeFormat(display, {
      day: "numeric",
      month: "long",
      year: "numeric",
    }),
    /** "14:30" or "2:30 pm". */
    time: new Intl.DateTimeFormat(display, {
      hour: hour12 ? "numeric" : "2-digit",
      minute: "2-digit",
      hour12,
    }),
  }
}

export type DateFormats = ReturnType<typeof dateFormats>

const formatsCache = new Map<string, DateFormats>()

/** `dateFormats` for the browser's conventions, made once per set. */
export function useDateFormats(): DateFormats {
  const c = useConventions()
  const key = `${c.display}/${c.numbers}/${c.hourCycle}`
  let formats = formatsCache.get(key)
  if (!formats) {
    formats = dateFormats(c)
    formatsCache.set(key, formats)
  }
  return formats
}
