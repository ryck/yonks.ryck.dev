import { describe, expect, it } from "vitest"

import { revealDelay } from "./card-motion"

describe("revealDelay", () => {
  it("starts at once, with gaps that shrink", () => {
    const delays = Array.from({ length: 12 }, (_, i) => revealDelay(i))
    expect(delays[0]).toBe(0)
    const gaps = delays.slice(1).map((d, i) => d - delays[i])
    expect(gaps[0]).toBeCloseTo(0.06)
    for (let i = 1; i < gaps.length; i++)
      expect(gaps[i]).toBeLessThan(gaps[i - 1])
  })

  it("never runs past 0.4s, however long the list", () => {
    expect(revealDelay(1000)).toBeLessThanOrEqual(0.4)
  })
})
