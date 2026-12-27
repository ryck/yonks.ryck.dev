import { beforeEach, describe, expect, it } from "vitest"

import type { YonkEvent } from "./events"

const memory = new Map<string, string>()
globalThis.localStorage = {
  getItem: (k: string) => memory.get(k) ?? null,
  setItem: (k: string, v: string) => void memory.set(k, v),
} as Storage

const { getEvents, importEvents } = await import("./store")

const event = (id: string, title = id): YonkEvent => ({
  id,
  emoji: "🎉",
  title,
  date: "2027-01-01T00:00:00.000Z",
  unit: "days",
  color: "sky",
  createdAt: "2026-12-27T00:00:00.000Z",
})

describe("importEvents", () => {
  beforeEach(() => memory.clear())

  it("adds new events and replaces ones with the same id", () => {
    importEvents([event("a"), event("b")])
    const result = importEvents([event("b", "B again"), event("c")])
    expect(result).toEqual({ added: 1, replaced: 1 })
    expect(getEvents().map((e) => e.title)).toEqual(["a", "B again", "c"])
  })
})
