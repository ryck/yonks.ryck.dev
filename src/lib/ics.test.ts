import { describe, expect, it } from "vitest"

import { icsFileName, toIcs } from "./ics"

const now = new Date("2026-12-27T12:00:00Z")

describe("toIcs", () => {
  it("makes a whole-day event of one at local midnight", () => {
    const ics = toIcs(
      {
        id: "a",
        emoji: "🎄",
        title: "Christmas",
        date: new Date(2027, 11, 25).toISOString(),
      },
      now
    )
    expect(ics).toContain("BEGIN:VEVENT\r\n")
    expect(ics).toContain("UID:a@yonks.ryck.dev\r\n")
    expect(ics).toContain("DTSTAMP:20261227T120000Z\r\n")
    expect(ics).toContain("DTSTART;VALUE=DATE:20271225\r\n")
    expect(ics).toContain("DTEND;VALUE=DATE:20271226\r\n")
    expect(ics).toContain("SUMMARY:🎄 Christmas\r\n")
    expect(ics.endsWith("END:VCALENDAR\r\n")).toBe(true)
  })

  it("gives one with a time an hour", () => {
    const ics = toIcs(
      { id: "b", emoji: "🚀", title: "Launch", date: "2027-03-01T14:30:00Z" },
      now
    )
    expect(ics).toContain("DTSTART:20270301T143000Z\r\n")
    expect(ics).toContain("DTEND:20270301T153000Z\r\n")
  })

  it("escapes text and folds long lines without splitting a character", () => {
    const notes = `Bring cake; candles, and a card\n${"🎂".repeat(40)}`
    const ics = toIcs(
      {
        id: "c",
        emoji: "🎉",
        title: "Party",
        date: "2027-03-01T14:30:00Z",
        notes,
      },
      now
    )
    expect(ics).toContain("DESCRIPTION:Bring cake\\; candles\\, and a card\\n")
    const encoder = new TextEncoder()
    for (const line of ics.split("\r\n")) {
      expect(encoder.encode(line).length).toBeLessThanOrEqual(75)
      expect(line).not.toContain("\uFFFD")
    }
    const unfolded = ics.replaceAll("\r\n ", "")
    expect(unfolded).toContain("🎂".repeat(40))
  })
})

describe("icsFileName", () => {
  it("slugs the title", () => {
    expect(icsFileName("Mum’s 70th!")).toBe("mums-70th.ics")
    expect(icsFileName("🎉")).toBe("event.ics")
  })
})
