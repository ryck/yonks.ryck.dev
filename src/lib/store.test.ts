import { beforeEach, describe, expect, it } from "vitest"

import type { YonkEvent } from "./events"

const memory = new Map<string, string>()
globalThis.localStorage = {
  getItem: (k: string) => memory.get(k) ?? null,
  setItem: (k: string, v: string) => void memory.set(k, v),
} as Storage

const {
  addEvent,
  getEvents,
  importEvents,
  removeEvent,
  reorderEvents,
  restoreEvent,
} = await import("./store")

/** Empties storage and the store's own copy of it. */
function reset() {
  for (const e of getEvents()) removeEvent(e.id)
  memory.clear()
}

const event = (id: string, title = id): YonkEvent => ({
  id,
  emoji: "🎉",
  title,
  date: "2027-01-01T00:00:00",
  unit: "days",
  color: "sky",
  createdAt: "2026-12-27T00:00:00.000Z",
})

describe("importEvents", () => {
  beforeEach(reset)

  it("adds new events and replaces ones with the same id", () => {
    importEvents([event("a"), event("b")])
    const result = importEvents([event("b", "B again"), event("c")])
    expect(result).toEqual({ added: 1, replaced: 1 })
    expect(getEvents().map((e) => e.title)).toEqual(["a", "B again", "c"])
  })
})

describe("removeEvent and restoreEvent", () => {
  beforeEach(reset)

  it("put a deleted event back in its place", () => {
    importEvents([event("a"), event("b"), event("c")])
    const removed = removeEvent("b")
    expect(removed?.index).toBe(1)
    expect(getEvents().map((e) => e.id)).toEqual(["a", "c"])
    restoreEvent(removed!)
    expect(getEvents().map((e) => e.id)).toEqual(["a", "b", "c"])
  })

  it("don't restore twice", () => {
    importEvents([event("a")])
    const removed = removeEvent("a")!
    restoreEvent(removed)
    restoreEvent(removed)
    expect(getEvents()).toHaveLength(1)
  })

  it("return nothing for an unknown id", () => {
    expect(removeEvent("nope")).toBeNull()
  })
})

const ids = () => getEvents().map((e) => e.id)

describe("reorderEvents", () => {
  beforeEach(reset)

  it("puts the events in the given order", () => {
    importEvents([event("a"), event("b"), event("c")])
    reorderEvents(["c", "a", "b"])
    expect(ids()).toEqual(["c", "a", "b"])
  })

  it("keeps the ones it leaves out, after the rest", () => {
    importEvents([event("a"), event("b"), event("c"), event("d")])
    reorderEvents(["c", "a"])
    expect(ids()).toEqual(["c", "a", "b", "d"])
  })

  it("ignores ids it doesn't know", () => {
    importEvents([event("a"), event("b")])
    reorderEvents(["x", "b", "a"])
    expect(ids()).toEqual(["b", "a"])
  })
})

describe("addEvent", () => {
  beforeEach(reset)

  it("puts a new event first", () => {
    importEvents([event("a"), event("b")])
    const added = addEvent({
      emoji: "🎉",
      title: "New",
      date: "2027-01-01T00:00:00",
      unit: "days",
      color: "sky",
    })
    expect(ids()).toEqual([added.id, "a", "b"])
  })
})
