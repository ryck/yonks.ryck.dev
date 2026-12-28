import { addDays, addHours, addMinutes, addMonths, addWeeks } from "date-fns"

export type MilestoneUnit =
  | "years"
  | "months"
  | "weeks"
  | "days"
  | "hours"
  | "minutes"

export type Milestone = {
  n: number
  unit: MilestoneUnit
  /** When the count reaches `n`. */
  at: Date
  /** "1,000 days to go", counting down, or "1,500 days" since. */
  toGo: boolean
}

const ADD: Record<MilestoneUnit, (date: Date, n: number) => Date> = {
  // In months, so half years work: addMonths clamps to the month's end.
  years: (date, n) => addMonths(date, n * 12),
  months: addMonths,
  weeks: addWeeks,
  days: addDays,
  hours: addHours,
  minutes: addMinutes,
}

/** Below these, round numbers come too often to be worth marking. */
const FLOOR: Record<MilestoneUnit, number> = {
  years: 0.5,
  months: 50,
  weeks: 100,
  days: 1000,
  hours: 10_000,
  minutes: 1_000_000,
}

/**
 * The round numbers for a unit, smallest first: half a year, then every
 * year; else 1, 1.5, 2, 2.5 and 5 × 10ⁿ.
 */
function* candidates(unit: MilestoneUnit): Generator<number> {
  if (unit === "years") {
    // Halves only in the first year: 6 months, then 1, 2, 3…
    yield 0.5
    for (let n = 1; n <= 10_000; n++) yield n
    return
  }
  for (let power = 1; power <= 1e12; power *= 10) {
    for (const step of [1, 1.5, 2, 2.5, 5]) {
      const n = step * power
      if (n >= FLOOR[unit]) yield n
    }
  }
}

/**
 * The next round numbers the count of `date` reaches, as of `now`, soonest
 * first: at most one per unit, and `limit` in all. Since a date, the next
 * round number up; until one, the next mark on the way down.
 */
export function milestones(date: Date, now: Date, limit = 3): Milestone[] {
  const toGo = date > now
  const found: Milestone[] = []
  for (const unit of Object.keys(ADD) as MilestoneUnit[]) {
    const add = ADD[unit]
    let next: Milestone | undefined
    for (const n of candidates(unit)) {
      const at = toGo ? add(date, -n) : add(date, n)
      if (toGo) {
        // Counting down: the biggest mark still ahead.
        if (at <= now) break
        next = { n, unit, at, toGo }
      } else if (at > now) {
        next = { n, unit, at, toGo }
        break
      }
    }
    if (next) found.push(next)
  }
  return found
    .toSorted((a, b) => a.at.getTime() - b.at.getTime())
    .slice(0, limit)
}

/** Until the browser's own is known: see `dateFormats` in locale.ts. */
const BRITISH = new Intl.NumberFormat("en-GB")

/**
 * A milestone as figure and unit: "1,500" "days", "4½" "years", "1" "year",
 * and half a year as "6" "months".
 */
export function milestoneLabel(
  m: Milestone,
  number: Intl.NumberFormat = BRITISH
): { n: string; unit: string } {
  if (m.unit === "years" && m.n === 0.5) return { n: "6", unit: "months" }
  const whole = Math.floor(m.n)
  const n =
    m.n === whole
      ? number.format(m.n)
      : `${whole === 0 ? "" : number.format(whole)}½`
  return { n, unit: m.n === 1 ? m.unit.slice(0, -1) : m.unit }
}
