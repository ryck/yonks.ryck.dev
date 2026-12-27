import { describe, expect, it } from "vitest"

import { fromBackup } from "./backup"
import { localDate, parseEvents, toLocalIso } from "./events"
import { decodeShare, shareUrl } from "./share"

// Run in two zones well away from UTC (vitest.config.ts): a date that
// leaned on UTC would land on the wrong day in one of them.
it("runs away from UTC", () => {
  expect(new Date(2027, 0, 1).getTimezoneOffset()).not.toBe(0)
})

describe("dates are wall-clock time in the browser's timezone", () => {
  it("writes a local time, with no zone", () => {
    expect(toLocalIso(new Date(2027, 4, 4))).toBe("2027-05-04T00:00:00")
    expect(toLocalIso(new Date(2027, 11, 31, 23, 59, 7))).toBe(
      "2027-12-31T23:59:07"
    )
  })

  it("reads it back as the same local day and time", () => {
    const date = new Date("2027-05-04T00:00:00")
    expect([date.getDate(), date.getHours()]).toEqual([4, 0])
  })

  it("turns an older, zoned date into the time it showed here", () => {
    const instant = "2027-05-03T23:00:00.000Z"
    expect(localDate(instant)).toBe(toLocalIso(new Date(instant)))
    expect(localDate("2027-05-04")).toBe("2027-05-04T00:00:00")
    expect(localDate("2027-05-04T09:30:00")).toBe("2027-05-04T09:30:00")
  })

  it("converts what storage and backups hold", () => {
    const stored = {
      id: "a",
      emoji: "🎂",
      title: "Mum",
      date: "2027-05-03T23:00:00.000Z",
      unit: "days",
      color: "coral",
      createdAt: "2026-01-01T00:00:00.000Z",
    }
    const expected = toLocalIso(new Date(stored.date))
    expect(parseEvents(JSON.stringify([stored]))[0]?.date).toBe(expected)
    expect(fromBackup(JSON.stringify([stored]))?.[0]?.date).toBe(expected)
  })

  it("keeps a shared birthday on its day, wherever it's opened", () => {
    const draft = {
      emoji: "🎂",
      title: "Mum",
      date: "2027-05-04T00:00:00",
      unit: "days" as const,
      color: "coral" as const,
    }
    const shared = decodeShare(new URL(shareUrl(draft)).hash)
    expect(shared?.date).toBe("2027-05-04T00:00:00")
  })
})
