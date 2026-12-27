import { describe, expect, it } from "vitest"

import { countSize } from "./count-size"

const parts = (...pairs: [string, string][]) =>
  pairs.map(([n, unit]) => ({ n, unit }))

describe("countSize", () => {
  it("goes big for a short single count", () => {
    expect(countSize(parts(["28", "weeks"]))).toBe("text-4xl")
    expect(countSize(parts(["362", "days"]))).toBe("text-4xl")
  })

  it("steps down as the count grows", () => {
    expect(countSize(parts(["12,927", "days"]))).toBe("text-3xl")
    expect(countSize(parts(["1,486,080", "minutes"]))).toBe("text-2xl")
    expect(countSize(parts(["2", "months"], ["1", "day"]))).toBe("text-3xl")
    expect(countSize(parts(["57", "years"], ["5", "months"]))).toBe("text-2xl")
    expect(
      countSize(parts(["57", "years"], ["5", "months"], ["6", "days"]))
    ).toBe("text-xl")
  })
})
