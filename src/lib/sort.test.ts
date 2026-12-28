import { describe, expect, it } from "vitest"

import type { YonkEvent } from "./events"
import { arrange, isSortMode } from "./sort"

const event = (title: string, date: string): YonkEvent => ({
  id: title,
  emoji: "🎉",
  title,
  date: `${date}T00:00:00`,
  unit: "days",
  color: "sky",
  createdAt: "2026-12-27T00:00:00.000Z",
})

const now = new Date(2027, 0, 1)
const events = [
  event("bravo", "2027-06-01"),
  event("Alpha", "2026-03-01"),
  event("Event 10", "2027-02-01"),
  event("Event 9", "2028-01-01"),
]
const titles = (list: YonkEvent[]) => list.map((e) => e.title)

describe("arrange", () => {
  it("by date: what's to come, soonest first, then the past", () => {
    expect(titles(arrange(events, "date", now))).toEqual([
      "Event 10",
      "bravo",
      "Event 9",
      "Alpha",
    ])
  })

  it("custom: the order they're kept in", () => {
    expect(arrange(events, "custom", now)).toBe(events)
  })

  it("A–Z: ignoring case, with numbers in number order", () => {
    expect(titles(arrange(events, "title", now))).toEqual([
      "Alpha",
      "bravo",
      "Event 9",
      "Event 10",
    ])
  })
})

describe("isSortMode", () => {
  it("knows the three", () => {
    expect(["date", "custom", "title"].every(isSortMode)).toBe(true)
    expect(isSortMode("size")).toBe(false)
    expect(isSortMode(null)).toBe(false)
  })
})
