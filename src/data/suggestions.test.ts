import { describe, expect, it } from "vitest"

import { SUGGESTIONS, easter } from "./suggestions"

describe("easter", () => {
  it("matches known dates", () => {
    expect(easter(2026)).toEqual(new Date(2026, 3, 5))
    expect(easter(2027)).toEqual(new Date(2027, 2, 28))
  })
})

describe("suggestions", () => {
  const now = new Date("2026-12-27T12:00")

  it("puts upcoming ones in the future and the rest in the past", () => {
    for (const s of SUGGESTIONS) {
      const date = s.date(now)
      if (s.group === "Upcoming") expect(date > now, s.id).toBe(true)
      else expect(date <= now, s.id).toBe(true)
    }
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
