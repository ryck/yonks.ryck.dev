import { describe, expect, it } from "vitest"

import { type YonkEvent, occurrence, ordinal, sortEvents } from "./events"
import { toIcs } from "./ics"
import { decodeShare, shareUrl } from "./share"

const local = (y: number, m: number, d: number, h = 0) =>
  new Date(y, m - 1, d, h)

const birthday = {
  date: local(1956, 5, 4).toISOString(),
  repeat: "yearly" as const,
}

describe("occurrence", () => {
  it("leaves a one-off on its date", () => {
    const date = local(2020, 1, 1)
    const when = occurrence({ date: date.toISOString() }, local(2026, 12, 27))
    expect(when).toEqual({ date, nth: 0, today: false })
  })

  it("moves a yearly event to its next anniversary", () => {
    const when = occurrence(birthday, local(2026, 12, 27))
    expect(when.date).toEqual(local(2027, 5, 4))
    expect(when.nth).toBe(71)
    expect(when.today).toBe(false)
  })

  it("stays on this year's when it's still to come", () => {
    expect(occurrence(birthday, local(2027, 3, 1)).date).toEqual(
      local(2027, 5, 4)
    )
  })

  it("is today for the whole of the day", () => {
    const when = occurrence(birthday, local(2027, 5, 4, 23))
    expect(when.date).toEqual(local(2027, 5, 4))
    expect(when.today).toBe(true)
    expect(when.nth).toBe(71)
  })

  it("keeps a first time still ahead as it is", () => {
    const date = local(2027, 12, 25)
    const when = occurrence(
      { date: date.toISOString(), repeat: "yearly" },
      local(2026, 12, 27)
    )
    expect(when).toEqual({ date, nth: 0, today: false })
  })

  it("puts 29 February on the 28th in other years", () => {
    const leap = {
      date: local(2024, 2, 29).toISOString(),
      repeat: "yearly" as const,
    }
    expect(occurrence(leap, local(2026, 12, 27)).date).toEqual(
      local(2027, 2, 28)
    )
    expect(occurrence(leap, local(2027, 12, 27)).date).toEqual(
      local(2028, 2, 29)
    )
  })
})

describe("ordinal", () => {
  it.each([
    [1, "1st"],
    [2, "2nd"],
    [3, "3rd"],
    [4, "4th"],
    [11, "11th"],
    [12, "12th"],
    [13, "13th"],
    [21, "21st"],
    [70, "70th"],
    [102, "102nd"],
  ])("%i → %s", (n, text) => expect(ordinal(n)).toBe(text))
})

const event = (id: string, date: Date, repeat?: "yearly"): YonkEvent => ({
  id,
  emoji: "🎂",
  title: id,
  date: date.toISOString(),
  unit: "days",
  color: "coral",
  createdAt: date.toISOString(),
  ...(repeat && { repeat }),
})

describe("sortEvents with yearly events", () => {
  it("sorts by the next anniversary, with today's first", () => {
    const now = local(2027, 5, 4, 12)
    const sorted = sortEvents(
      [
        event("past", local(2020, 1, 1)),
        event("soon", local(2027, 6, 1)),
        event("birthday", local(1956, 5, 4), "yearly"),
        event("anniversary", local(2010, 5, 20), "yearly"),
      ],
      now
    )
    expect(sorted.map((e) => e.id)).toEqual([
      "birthday",
      "anniversary",
      "soon",
      "past",
    ])
  })
})

describe("yearly events elsewhere", () => {
  it("repeat in a calendar from the first date", () => {
    const ics = toIcs({ id: "b", emoji: "🎂", title: "Mum", ...birthday })
    expect(ics).toContain("DTSTART;VALUE=DATE:19560504\r\n")
    expect(ics).toContain("RRULE:FREQ=YEARLY\r\n")
  })

  it("keep repeating through a share link", () => {
    const draft = {
      emoji: "🎂",
      title: "Mum",
      unit: "days" as const,
      color: "coral" as const,
      ...birthday,
    }
    expect(decodeShare(new URL(shareUrl(draft)).hash)).toEqual(draft)
  })
})
