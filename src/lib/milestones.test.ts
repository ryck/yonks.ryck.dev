import { describe, expect, it } from "vitest"

import { milestones } from "./milestones"

const local = (y: number, m: number, d: number, h = 0) =>
  new Date(y, m - 1, d, h)
const brief = (list: ReturnType<typeof milestones>) =>
  list.map((m) => `${m.n} ${m.unit}${m.toGo ? " to go" : ""}`)

describe("milestones since a date", () => {
  const now = local(2026, 12, 27, 12)

  it("are the next round numbers, soonest first, three at most", () => {
    // 1 Jan 2023: 1,456 days, 208 weeks, 47 months, 3 years so far.
    const list = milestones(local(2023, 1, 1), now)
    expect(brief(list)).toEqual(["4 years", "1500 days", "50 months"])
    expect(list[0]?.at).toEqual(local(2027, 1, 1))
    expect(list[1]?.at).toEqual(local(2027, 2, 9))
    expect(list[2]?.at).toEqual(local(2027, 3, 1))
  })

  it("are sorted by when they're reached", () => {
    const list = milestones(local(2023, 1, 1), now)
    const times = list.map((m) => m.at.getTime())
    expect(times).toEqual(times.toSorted((a, b) => a - b))
    expect(list.every((m) => m.at > now)).toBe(true)
  })

  it("reach far for old dates", () => {
    // The Moon landing: about 20,614 days, 689 months and 57 years ago.
    const list = milestones(new Date("1969-07-20T20:17:00Z"), now)
    expect(brief(list)).toEqual(["58 years", "25000 days", "1000 months"])
  })

  it("start from a unit's floor for recent ones", () => {
    const list = milestones(local(2026, 12, 1), now)
    // 10,000 hours is 417 days; a million minutes, 694.
    expect(brief(list)).toEqual(["1 years", "10000 hours", "1000000 minutes"])
  })
})

describe("milestones until a date", () => {
  const now = local(2026, 12, 27, 12)

  it("are the marks on the way down", () => {
    // 1 Jan 2031: 4 years, 48 months, 209 weeks, 1,465 days to go.
    const list = milestones(local(2031, 1, 1), now)
    expect(list.every((m) => m.toGo)).toBe(true)
    expect(brief(list)).toEqual([
      "4 years to go",
      "200 weeks to go",
      "2000000 minutes to go",
    ])
    expect(list[0]?.at).toEqual(local(2027, 1, 1))
    expect(list[1]?.at).toEqual(local(2027, 3, 3)) // 1,400 days before
  })

  it("leave out marks already passed", () => {
    // 10 days away: no round number left in any unit but minutes and hours.
    expect(milestones(local(2027, 1, 6), now)).toEqual([])
  })
})
