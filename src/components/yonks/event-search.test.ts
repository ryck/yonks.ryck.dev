import { describe, expect, it } from "vitest"

import type { YonkEvent } from "@/lib/events"

import { searchEvents } from "./event-search"

const event = (title: string, notes?: string): YonkEvent => ({
  id: title,
  emoji: "🎉",
  title,
  date: "2027-01-01T00:00:00",
  unit: "days",
  color: "coral",
  createdAt: "2026-12-27T00:00:00.000Z",
  ...(notes && { notes }),
})

const events = [
  event("Christmas"),
  event("Café opening", "Bring the cake"),
  event("Mum’s birthday"),
]
const titles = (list: YonkEvent[]) => list.map((e) => e.title)

describe("searchEvents", () => {
  it("keeps every event for an empty query", () => {
    expect(searchEvents(events, "  ")).toBe(events)
  })

  it("matches titles, ignoring case", () => {
    expect(titles(searchEvents(events, "CHRIST"))).toEqual(["Christmas"])
  })

  it("matches notes too", () => {
    expect(titles(searchEvents(events, "cake"))).toEqual(["Café opening"])
  })

  it("ignores accents", () => {
    expect(titles(searchEvents(events, "cafe"))).toEqual(["Café opening"])
  })

  it("finds nothing when nothing matches", () => {
    expect(searchEvents(events, "zebra")).toEqual([])
  })
})
