import { describe, expect, it } from "vitest"

import { milestoneLabel, milestones } from "./milestones"

const local = (y: number, m: number, d: number, h = 0) =>
  new Date(y, m - 1, d, h)
const brief = (list: ReturnType<typeof milestones>) =>
  list.map((m) => {
    const { n, unit } = milestoneLabel(m)
    return `${n} ${unit}${m.toGo ? " to go" : ""}`
  })

describe("milestones since a date", () => {
  const now = local(2026, 12, 27, 12)

  it("are the next round numbers, soonest first, three at most", () => {
    // 1 Jan 2023: 1,456 days, 208 weeks, 47 months, 3 years so far.
    const list = milestones(local(2023, 1, 1), now)
    expect(brief(list)).toEqual(["4 years", "1,500 days", "50 months"])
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
    // The Moon landing: 57 years 5 months, 20,614 days and 689 months ago.
    const list = milestones(new Date("1969-07-20T20:17:00Z"), now)
    expect(brief(list)).toEqual(["58 years", "25,000 days", "1,000 months"])
  })

  it("start from a unit's floor for recent ones", () => {
    const list = milestones(local(2026, 12, 1), now)
    // Half a year; 10,000 hours, 417 days in; a million minutes, 694.
    expect(brief(list)).toEqual([
      "6 months",
      "10,000 hours",
      "1,000,000 minutes",
    ])
  })
})

describe("half a year", () => {
  const now = local(2026, 12, 27, 12)

  it("is a milestone in the first year only", () => {
    expect(brief(milestones(local(2026, 12, 1), now))[0]).toBe("6 months")
    expect(brief(milestones(local(2026, 3, 1), now))).toContain("1 year")
    expect(brief(milestones(local(2025, 3, 1), now))).toContain("2 years")
  })

  it("counts down too, under a year to go", () => {
    expect(brief(milestones(local(2027, 9, 1), now))).toContain(
      "6 months to go"
    )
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
      "2,000,000 minutes to go",
    ])
    expect(list[0]?.at).toEqual(local(2027, 1, 1))
    expect(list[1]?.at).toEqual(local(2027, 3, 3)) // 1,400 days before
  })

  it("leave out marks already passed", () => {
    // 10 days away: no round number left in any unit but minutes and hours.
    expect(milestones(local(2027, 1, 6), now)).toEqual([])
  })
})

describe("milestoneLabel", () => {
  const at = new Date()
  it.each([
    [0.5, "years", "6 months"],
    [1, "years", "1 year"],
    [1.5, "years", "1½ years"],
    [57.5, "years", "57½ years"],
    [1500, "days", "1,500 days"],
  ] as const)("%d %s → %s", (n, unit, text) => {
    const { n: figure, unit: label } = milestoneLabel({
      n,
      unit,
      at,
      toGo: false,
    })
    expect(`${figure} ${label}`).toBe(text)
  })

  it("groups the figure the browser's way", () => {
    const m = { n: 25_000_000, unit: "minutes", at, toGo: false } as const
    expect(milestoneLabel(m).n).toBe("25,000,000")
    expect(milestoneLabel(m, new Intl.NumberFormat("de-DE")).n).toBe(
      "25.000.000"
    )
    const half = { n: 1500.5, unit: "years", at, toGo: false } as const
    expect(milestoneLabel(half, new Intl.NumberFormat("de-DE")).n).toBe(
      "1.500½"
    )
  })
})
