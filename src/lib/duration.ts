import {
  addDays,
  addMonths,
  differenceInDays,
  differenceInHours,
  differenceInMinutes,
  differenceInMonths,
} from "date-fns"

import type { Unit } from "./events"

export type Direction = "since" | "until"

export type Count = {
  /** The headline: "128", or "2y 3m 5d" for `combined`. */
  value: string
  /** The unit under it, pluralised: "days", "day", or "" for `combined`. */
  label: string
  /**
   * The same, as figure and unit pairs, largest first: one for a single unit,
   * up to three for `combined`. For drawing the figures and units differently.
   */
  parts: { n: string; unit: string }[]
  direction: Direction
}

/**
 * Whole calendar months from `a` to `b`, with `a <= b`. Month ends count as
 * full months: 31 Jan to 28 Feb is one.
 */
export function monthsBetween(a: Date, b: Date): number {
  return Math.max(0, differenceInMonths(b, a))
}

/** date-fns's: clamped to the end of the month, so 31 Jan + 1 month is 28 Feb. */
export { addMonths }

function plural(n: number, word: string): string {
  return n === 1 ? word : `${word}s`
}

/** Until the browser's own is known: see `dateFormats` in locale.ts. */
const BRITISH = new Intl.NumberFormat("en-GB")

/** The parts of a combined count, largest first, zeros dropped. */
export function combinedParts(a: Date, b: Date): { n: number; unit: string }[] {
  const months = monthsBetween(a, b)
  const years = Math.floor(months / 12)
  const anchor = addMonths(a, months)
  const days = differenceInDays(b, anchor)
  const rest = addDays(anchor, days)
  const parts = [
    { n: years, unit: "year" },
    { n: months % 12, unit: "month" },
    { n: days, unit: "day" },
  ].filter((p) => p.n > 0)
  if (parts.length > 0) return parts
  // Under a day: hours and minutes instead.
  const hours = differenceInHours(b, rest)
  const minutes = differenceInMinutes(b, rest) % 60
  const small = [
    { n: hours, unit: "hour" },
    { n: minutes, unit: "minute" },
  ].filter((p) => p.n > 0)
  return small.length > 0 ? small : [{ n: 0, unit: "minute" }]
}

/** How long since, or until, `date`, as of `now`, in `unit`. */
export function count(
  date: Date,
  now: Date,
  unit: Unit,
  numberFormat: Intl.NumberFormat = BRITISH
): Count {
  const direction: Direction =
    date.getTime() <= now.getTime() ? "since" : "until"
  const [a, b] = direction === "since" ? [date, now] : [now, date]

  if (unit === "combined") {
    const parts = combinedParts(a, b).map((p) => ({
      n: numberFormat.format(p.n),
      unit: plural(p.n, p.unit),
    }))
    return {
      value: parts.map((p) => `${p.n} ${p.unit}`).join(", "),
      label: "",
      parts,
      direction,
    }
  }

  let n: number
  switch (unit) {
    case "minutes":
      n = differenceInMinutes(b, a)
      break
    case "hours":
      n = differenceInHours(b, a)
      break
    case "days":
      // Whole days by the calendar, so a clock change can't skew them.
      n = differenceInDays(b, a)
      break
    case "weeks":
      n = Math.floor(differenceInDays(b, a) / 7)
      break
    case "months":
      n = monthsBetween(a, b)
      break
    case "years":
      // From months, not differenceInYears: a 29 Feb birthday comes round on
      // 28 Feb, as in `occurrence`.
      n = Math.floor(monthsBetween(a, b) / 12)
      break
  }
  const value = numberFormat.format(n)
  const label = plural(n, unit.slice(0, -1))
  return { value, label, parts: [{ n: value, unit: label }], direction }
}
