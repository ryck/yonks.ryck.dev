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

const MINUTE = 60_000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

/** Whole calendar months from `a` to `b`, with `a <= b`. */
export function monthsBetween(a: Date, b: Date): number {
  let months =
    (b.getFullYear() - a.getFullYear()) * 12 + (b.getMonth() - a.getMonth())
  // Not a full month yet if the day (or time) of the month has not come round.
  if (addMonths(a, months) > b) months--
  return Math.max(0, months)
}

/**
 * `date` plus `n` months, clamped to the end of the month: Jan 31 + 1 month is
 * Feb 28 (or 29), not Mar 3.
 */
export function addMonths(date: Date, n: number): Date {
  const result = new Date(date)
  const day = date.getDate()
  result.setDate(1)
  result.setMonth(result.getMonth() + n)
  const lastDay = new Date(
    result.getFullYear(),
    result.getMonth() + 1,
    0
  ).getDate()
  result.setDate(Math.min(day, lastDay))
  return result
}

/** Calendar days between two instants, by local midnight, so DST cannot skew them. */
function daysBetween(a: Date, b: Date): number {
  const from = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())
  const to = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate())
  let days = Math.round((to - from) / DAY)
  // The time of day has not come round yet on the last day.
  const aTime = a.getHours() * HOUR + a.getMinutes() * MINUTE + a.getSeconds()
  const bTime = b.getHours() * HOUR + b.getMinutes() * MINUTE + b.getSeconds()
  if (days > 0 && bTime < aTime) days--
  return days
}

function plural(n: number, word: string): string {
  return n === 1 ? word : `${word}s`
}

const numberFormat = new Intl.NumberFormat("en-GB")

/** The parts of a combined count, largest first, zeros dropped. */
export function combinedParts(a: Date, b: Date): { n: number; unit: string }[] {
  const months = monthsBetween(a, b)
  const years = Math.floor(months / 12)
  const anchor = addMonths(a, months)
  const days = daysBetween(anchor, b)
  const rest = b.getTime() - anchor.getTime() - days * DAY
  const parts = [
    { n: years, unit: "year" },
    { n: months % 12, unit: "month" },
    { n: days, unit: "day" },
  ].filter((p) => p.n > 0)
  if (parts.length > 0) return parts
  // Under a day: hours and minutes instead.
  const hours = Math.floor(rest / HOUR)
  const minutes = Math.floor((rest % HOUR) / MINUTE)
  const small = [
    { n: hours, unit: "hour" },
    { n: minutes, unit: "minute" },
  ].filter((p) => p.n > 0)
  return small.length > 0 ? small : [{ n: 0, unit: "minute" }]
}

/** How long since, or until, `date`, as of `now`, in `unit`. */
export function count(date: Date, now: Date, unit: Unit): Count {
  const direction: Direction =
    date.getTime() <= now.getTime() ? "since" : "until"
  const [a, b] = direction === "since" ? [date, now] : [now, date]
  const ms = b.getTime() - a.getTime()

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
      n = Math.floor(ms / MINUTE)
      break
    case "hours":
      n = Math.floor(ms / HOUR)
      break
    case "days":
      n = daysBetween(a, b)
      break
    case "weeks":
      n = Math.floor(daysBetween(a, b) / 7)
      break
    case "months":
      n = monthsBetween(a, b)
      break
    case "years":
      n = Math.floor(monthsBetween(a, b) / 12)
      break
  }
  const value = numberFormat.format(n)
  const label = plural(n, unit.slice(0, -1))
  return { value, label, parts: [{ n: value, unit: label }], direction }
}
