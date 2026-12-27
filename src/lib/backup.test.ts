import { describe, expect, it } from "vitest"

import { backupFileName, fromBackup, toBackup } from "./backup"
import type { YonkEvent } from "./events"

const event: YonkEvent = {
  id: "a",
  emoji: "🎉",
  title: "Party",
  date: "2027-01-01T00:00:00.000Z",
  unit: "days",
  color: "sky",
  createdAt: "2026-12-27T00:00:00.000Z",
}

describe("backups", () => {
  it("round-trips through Export and Import", () => {
    const text = JSON.stringify(toBackup([event]))
    expect(fromBackup(text)).toEqual([event])
  })

  it("takes a bare array too", () => {
    expect(fromBackup(JSON.stringify([event]))).toEqual([event])
  })

  it("drops events that don't check out, and keeps the rest", () => {
    const text = JSON.stringify([event, { ...event, id: "b", unit: "aeons" }])
    expect(fromBackup(text)).toEqual([event])
  })

  it("refuses what isn't a backup", () => {
    expect(fromBackup("not json")).toBeNull()
    expect(fromBackup('{"hello":"world"}')).toBeNull()
    expect(fromBackup('[{"id":1}]')).toBeNull()
  })

  it("accepts an empty one", () => {
    expect(fromBackup(JSON.stringify(toBackup([])))).toEqual([])
  })

  it("names the file by the day", () => {
    expect(backupFileName(new Date(2026, 11, 7))).toBe("yonks-2026-12-07.json")
  })
})
