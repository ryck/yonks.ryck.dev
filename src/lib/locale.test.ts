import { afterEach, beforeEach, describe, expect, it } from "vitest"

import {
  conventions,
  dateFormats,
  displayLocale,
  hourCycle,
  weekStartsOn,
} from "./locale"

describe("conventions", () => {
  it("British English: Monday, 24 hours", () => {
    expect(conventions("en-GB")).toEqual({
      display: "en-GB",
      numbers: "en-GB",
      weekStartsOn: 1,
      hourCycle: 24,
    })
  })

  it("American English: Sunday, 12 hours", () => {
    expect(conventions("en-US")).toEqual({
      display: "en-US",
      numbers: "en-US",
      weekStartsOn: 0,
      hourCycle: 12,
    })
  })

  it("French: Monday and 24 hours, written in British English", () => {
    expect(conventions("fr-FR")).toEqual({
      display: "en-GB",
      numbers: "fr-FR",
      weekStartsOn: 1,
      hourCycle: 24,
    })
  })

  it("Indian English: 12 hours", () => {
    expect(hourCycle("en-IN")).toBe(12)
    expect(displayLocale("en-IN")).toBe("en-IN")
  })

  it("Egypt: Saturday", () => {
    expect(weekStartsOn("ar-EG")).toBe(6)
  })

  it("a tag it can't read: the defaults", () => {
    expect(conventions("not a locale")).toEqual({
      display: "en-GB",
      numbers: "en-GB",
      weekStartsOn: 1,
      hourCycle: 24,
    })
  })
})

describe("without Intl.Locale's week info, as in Firefox", () => {
  const proto = Intl.Locale.prototype
  const names = ["getWeekInfo", "weekInfo"] as const
  const saved = names.map((name) =>
    Object.getOwnPropertyDescriptor(proto, name)
  )

  beforeEach(() => {
    for (const name of names) {
      Object.defineProperty(proto, name, {
        configurable: true,
        get: () => undefined,
      })
    }
  })
  afterEach(() => {
    for (const [i, name] of names.entries()) {
      const descriptor = saved[i]
      if (descriptor) Object.defineProperty(proto, name, descriptor)
      else delete (proto as unknown as Record<string, unknown>)[name]
    }
  })

  it("falls back on the region", () => {
    expect(weekStartsOn("en-US")).toBe(0)
    expect(weekStartsOn("en-GB")).toBe(1)
    expect(weekStartsOn("ar-EG")).toBe(6)
    // A language alone: its likeliest region (en → US).
    expect(weekStartsOn("en")).toBe(0)
    expect(weekStartsOn("de")).toBe(1)
  })
})

describe("dateFormats", () => {
  const at = new Date(2027, 2, 6, 14, 30)

  it("writes British dates and a 24-hour clock", () => {
    const f = dateFormats(conventions("en-GB"))
    expect(f.date.format(at)).toMatch(/^Sat,? 6 Mar 2027$/)
    expect(f.time.format(at)).toBe("14:30")
  })

  it("writes American dates and a 12-hour clock", () => {
    const f = dateFormats(conventions("en-US"))
    expect(f.date.format(at)).toBe("Sat, Mar 6, 2027")
    expect(f.time.format(at)).toMatch(/^2:30\sPM$/)
  })

  it("writes British English with a German clock for German", () => {
    const f = dateFormats(conventions("de-DE"))
    expect(f.date.format(at)).toMatch(/^Sat,? 6 Mar 2027$/)
    expect(f.time.format(at)).toBe("14:30")
  })
})

const big = (tag: string) => dateFormats(conventions(tag)).number.format(25e6)

describe("numbers", () => {
  it("are grouped the browser's way", () => {
    expect(big("en-GB")).toBe("25,000,000")
    expect(big("de-DE")).toBe("25.000.000")
    expect(big("fr-FR")).toMatch(/^25\s000\s000$/)
    expect(big("en-IN")).toBe("2,50,00,000")
  })

  it("in Latin digits, among English words", () => {
    expect(big("ar-EG")).toMatch(/^25.000.000$/)
  })
})
