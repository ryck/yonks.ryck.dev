import { describe, expect, it } from "vitest"

import { parseEvents, sortEvents, type YonkEvent } from "./events"

const event = (id: string, date: string): YonkEvent => ({
  id,
  emoji: "🎉",
  title: id,
  date,
  unit: "days",
  color: "sky",
  createdAt: "2026-12-27T00:00:00Z",
})

describe("parseEvents", () => {
  it("drops anything malformed", () => {
    const raw = JSON.stringify([
      event("ok", "2027-01-01T00:00:00Z"),
      { ...event("bad-unit", "2027-01-01T00:00:00Z"), unit: "fortnights" },
      { ...event("bad-date", "nope") },
      { ...event("custom", "2027-01-01T00:00:00Z"), color: "#a1b2c3" },
      { ...event("bad-color", "2027-01-01T00:00:00Z"), color: "red" },
      null,
    ])
    expect(parseEvents(raw).map((e) => e.id)).toEqual(["ok", "custom"])
  })

  it("survives junk", () => {
    expect(parseEvents("{")).toEqual([])
    expect(parseEvents(null)).toEqual([])
    expect(parseEvents('{"a":1}')).toEqual([])
  })
})

describe("sortEvents", () => {
  it("puts the soonest upcoming first, then the most recent past", () => {
    const now = new Date("2026-12-27T12:00:00Z")
    const sorted = sortEvents(
      [
        event("long-ago", "1969-07-20T00:00:00Z"),
        event("later", "2027-06-01T00:00:00Z"),
        event("yesterday", "2026-12-26T00:00:00Z"),
        event("soon", "2027-01-01T00:00:00Z"),
      ],
      now
    )
    expect(sorted.map((e) => e.id)).toEqual([
      "soon",
      "later",
      "yesterday",
      "long-ago",
    ])
  })
})
