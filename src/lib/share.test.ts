import { describe, expect, it } from "vitest"

import type { EventDraft } from "./events"
import { decodeShare, shareUrl } from "./share"

const draft: EventDraft = {
  emoji: "🎂",
  title: "Mum’s 70th",
  date: "2027-05-04T00:00:00.000Z",
  unit: "days",
  color: "#a1b2c3",
  notes: "Cake & café",
  suggestion: "ignored",
}

describe("share links", () => {
  it("round-trip an event, without its suggestion id", () => {
    const url = shareUrl(draft)
    expect(url.startsWith("https://yonks.ryck.dev/#add=")).toBe(true)
    const { suggestion: _, ...rest } = draft
    expect(decodeShare(new URL(url).hash)).toEqual(rest)
  })

  it("are URL-safe", () => {
    expect(new URL(shareUrl(draft)).hash).toMatch(/^#add=[\w-]+$/)
  })

  it("refuse what isn't one", () => {
    expect(decodeShare("")).toBeNull()
    expect(decodeShare("#top")).toBeNull()
    expect(decodeShare("#add=%%%")).toBeNull()
    expect(decodeShare(`#add=${btoa('{"title":"x"}')}`)).toBeNull()
  })
})
