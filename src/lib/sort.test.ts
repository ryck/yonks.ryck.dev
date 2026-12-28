import { describe, expect, it, vi } from "vitest"

import type { YonkEvent } from "./events"
import { arrange, colourPlace, hexToOklch, isSortMode } from "./sort"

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
    expect(titles(arrange(events, "az", now))).toEqual([
      "Alpha",
      "bravo",
      "Event 9",
      "Event 10",
    ])
  })
})

const coloured = (title: string, color: YonkEvent["color"]) => ({
  ...event(title, "2027-06-01"),
  color,
})

describe("tint", () => {
  it("goes round the wheel from coral to pink, then the greys", () => {
    const list = [
      coloured("slate", "slate"),
      coloured("pink", "pink"),
      coloured("sky", "sky"),
      coloured("coral", "coral"),
      coloured("lime", "lime"),
    ]
    expect(titles(arrange(list, "tint", now))).toEqual([
      "coral",
      "lime",
      "sky",
      "pink",
      "slate",
    ])
  })

  it("puts a custom colour among the presets of its hue", () => {
    // A green between lime (135) and teal (180).
    expect(colourPlace("#2e8b57")).toBeGreaterThan(colourPlace("lime"))
    expect(colourPlace("#2e8b57")).toBeLessThan(colourPlace("teal"))
    // Grey, light before dark, after every colour.
    expect(colourPlace("#cccccc")).toBeGreaterThan(colourPlace("pink"))
    expect(colourPlace("#cccccc")).toBeLessThan(colourPlace("#333333"))
  })

  it("keeps one colour's events in date order", () => {
    const list = [
      { ...coloured("later", "sky"), date: "2028-01-01T00:00:00" },
      { ...coloured("sooner", "sky"), date: "2027-02-01T00:00:00" },
    ]
    expect(titles(arrange(list, "tint", now))).toEqual(["sooner", "later"])
  })
})

describe("hexToOklch", () => {
  it("matches the CSS reference values", () => {
    const red = hexToOklch("#ff0000")
    expect(red.l).toBeCloseTo(0.628, 3)
    expect(red.c).toBeCloseTo(0.258, 3)
    expect(red.h).toBeCloseTo(29.23, 1)
    expect(hexToOklch("#ffffff").c).toBeCloseTo(0, 4)
  })
})

describe("isSortMode", () => {
  it("knows the four", () => {
    expect(["date", "az", "tint", "custom"].every(isSortMode)).toBe(true)
    expect(isSortMode("title")).toBe(false)
    expect(isSortMode("size")).toBe(false)
    expect(isSortMode(null)).toBe(false)
  })
})

describe("getSortMode", () => {
  it("reads the old names as the new", async () => {
    const memory = new Map<string, string>([["yonks:sort", "colour"]])
    vi.stubGlobal("localStorage", {
      getItem: (k: string) => memory.get(k) ?? null,
      setItem: (k: string, v: string) => void memory.set(k, v),
    })
    vi.resetModules()
    const { getSortMode } = await import("./sort")
    expect(getSortMode()).toBe("tint")
    vi.unstubAllGlobals()
  })
})
