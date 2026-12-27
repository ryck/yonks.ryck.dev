import { describe, expect, it } from "vitest"

import { addMonths, count, monthsBetween } from "./duration"

const d = (s: string) => new Date(s)

describe("addMonths", () => {
  it("clamps to the end of a shorter month", () => {
    expect(addMonths(d("2026-01-31T00:00"), 1)).toEqual(d("2026-02-28T00:00"))
    expect(addMonths(d("2028-01-31T00:00"), 1)).toEqual(d("2028-02-29T00:00"))
  })
})

describe("monthsBetween", () => {
  it("counts only whole months", () => {
    expect(monthsBetween(d("2026-01-15T00:00"), d("2026-03-14T00:00"))).toBe(1)
    expect(monthsBetween(d("2026-01-15T00:00"), d("2026-03-15T00:00"))).toBe(2)
  })
  it("treats a month-end start as complete at the next month's end", () => {
    expect(monthsBetween(d("2026-01-31T00:00"), d("2026-02-28T00:00"))).toBe(1)
  })
})

describe("count", () => {
  const now = d("2026-12-27T12:00")

  it("counts down to the future", () => {
    expect(count(d("2026-12-31T12:00"), now, "days")).toMatchObject({
      value: "4",
      label: "days",
      direction: "until",
    })
  })

  it("counts up from the past, singular when one", () => {
    expect(count(d("2026-12-26T12:00"), now, "days")).toMatchObject({
      value: "1",
      label: "day",
      direction: "since",
    })
  })

  it("does not count a day whose time has not come round", () => {
    expect(count(d("2026-12-26T13:00"), now, "days").value).toBe("0")
  })

  it("counts every unit", () => {
    const past = d("2024-02-29T12:00")
    expect(count(past, now, "minutes").value).toBe("1,486,080")
    expect(count(past, now, "hours").value).toBe("24,768")
    expect(count(past, now, "weeks").value).toBe("147")
    expect(count(past, now, "months").value).toBe("33")
    expect(count(past, now, "years")).toMatchObject({
      value: "2",
      label: "years",
    })
  })

  it("gives the parts as figure and unit pairs", () => {
    expect(count(d("2024-12-20T12:00"), now, "combined").parts).toEqual([
      { n: "2", unit: "years" },
      { n: "7", unit: "days" },
    ])
    expect(count(d("2024-02-29T12:00"), now, "hours").parts).toEqual([
      { n: "24,768", unit: "hours" },
    ])
  })

  it("combines years, months and days, dropping zeros", () => {
    expect(count(d("2024-12-20T12:00"), now, "combined").value).toBe(
      "2 years, 7 days"
    )
    expect(count(d("2027-02-28T12:00"), now, "combined")).toMatchObject({
      value: "2 months, 1 day",
      direction: "until",
    })
  })

  it("falls back to hours and minutes under a day", () => {
    expect(count(d("2026-12-27T21:30"), now, "combined").value).toBe(
      "9 hours, 30 minutes"
    )
  })
})
