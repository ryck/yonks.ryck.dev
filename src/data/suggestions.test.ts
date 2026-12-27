import { describe, expect, it } from "vitest"

import {
  SUGGESTIONS,
  easter,
  nextFriday13,
  nextFullMoon,
  nextLeapDay,
} from "./suggestions"

describe("easter", () => {
  it("matches known dates", () => {
    expect(easter(2026)).toEqual(new Date(2026, 3, 5))
    expect(easter(2027)).toEqual(new Date(2027, 2, 28))
  })
})

describe("suggestions", () => {
  const now = new Date("2026-12-27T12:00")

  it("keeps the ones that come round in the future", () => {
    const later = new Date("2031-06-01T12:00")
    for (const id of [
      "christmas",
      "weekend",
      "full-moon",
      "friday-13",
      "pancake",
      "leap-day",
    ]) {
      const s = SUGGESTIONS.find((x) => x.id === id)!
      expect(s.date(now) > now, id).toBe(true)
      expect(s.date(later) > later, id).toBe(true)
    }
  })

  it("works out Pancake Day from Easter", () => {
    const pancake = SUGGESTIONS.find((s) => s.id === "pancake")!
    expect(pancake.date(now)).toEqual(new Date(2027, 1, 9))
  })

  it("finds the next Friday the 13th and leap day", () => {
    expect(nextFriday13(now)).toEqual(new Date(2027, 7, 13))
    expect(nextLeapDay(now)).toEqual(new Date(2028, 1, 29))
  })

  it("puts the next full moon within a lunar month", () => {
    const moon = nextFullMoon(now).getTime() - now.getTime()
    expect(moon).toBeGreaterThan(0)
    expect(moon).toBeLessThan(29.54 * 86_400_000)
  })

  it("rolls an annual date over once it has passed", () => {
    const christmas = SUGGESTIONS.find((s) => s.id === "christmas")!
    expect(christmas.date(now)).toEqual(new Date(2027, 11, 25))
  })

  it("has unique ids", () => {
    const ids = SUGGESTIONS.map((s) => s.id)
    expect(new Set(ids).size).toBe(ids.length)
  })
})
