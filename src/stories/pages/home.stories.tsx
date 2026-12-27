import type { Meta, StoryObj } from "@storybook/tanstack-react"
import { expect, userEvent, waitFor, within } from "storybook/test"

import { page } from "../../../.storybook/router"
import type { EventDraft } from "@/lib/events"
import { addEvent } from "@/lib/store"
import { Route } from "@/routes/index"

const draft = (
  emoji: string,
  title: string,
  date: string,
  extra: Partial<EventDraft> = {}
): EventDraft => ({
  emoji,
  title,
  date,
  unit: "combined",
  color: "violet",
  ...extra,
})

/** Enough events for the search box: it shows from nine. */
const events: EventDraft[] = [
  draft("🎂", "Mum’s birthday", "1956-01-06T00:00:00", {
    repeat: "yearly",
    unit: "days",
  }),
  draft("🌕", "Moon landing", "1969-07-20T21:17:00", {
    color: "teal",
    notes: "One small step",
  }),
  draft("🚀", "Launch", "2027-03-01T09:30:00", { color: "amber" }),
  draft("🏠", "Moved in", "2019-09-14T00:00:00", {
    color: "lime",
    unit: "weeks",
  }),
  draft("💍", "Anniversary", "2021-06-12T00:00:00", {
    repeat: "yearly",
    color: "pink",
  }),
  draft("✈️", "Japan trip", "2027-04-02T07:10:00", {
    color: "sky",
    unit: "days",
  }),
  draft("🎓", "Graduation", "2014-07-18T00:00:00", { color: "indigo" }),
  draft("🐶", "Biscuit came home", "2022-02-27T00:00:00", {
    color: "coral",
    notes: "The puppy",
  }),
  draft("🚭", "Quit smoking", "2024-01-01T00:00:00", {
    color: "slate",
    unit: "days",
  }),
  draft("🏃", "Marathon", "2027-10-03T09:00:00", { color: "#2f6fc4" }),
  draft("🎄", "Christmas", "2027-12-25T00:00:00", {
    repeat: "yearly",
    color: "coral",
    unit: "days",
  }),
  draft("👶", "Lena born", "2017-11-30T04:12:00", { color: "#7c3aed" }),
]

const meta = {
  title: "Pages/Home",
  parameters: { layout: "fullscreen", ...page(Route) },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

/** A first visit: the intro and the suggestions. */
export const FirstVisit: Story = {}

/** Twelve events, enough for the search box. */
export const WithSearch: Story = {
  beforeEach() {
    for (const event of events) addEvent(event)
  },
  async play({ canvasElement }) {
    const canvas = within(canvasElement)
    const search = await canvas.findByRole("searchbox", {
      name: "Search events",
    })
    await expect(canvas.getAllByRole("listitem")).toHaveLength(events.length)
    // Notes count too: "puppy" finds Biscuit.
    await userEvent.type(search, "puppy")
    await waitFor(() => expect(canvas.getAllByRole("listitem")).toHaveLength(1))
    await expect(canvas.getByText("Biscuit came home")).toBeVisible()
  },
}

/** A search that matches nothing. */
export const NoMatch: Story = {
  beforeEach() {
    for (const event of events) addEvent(event)
  },
  async play({ canvasElement }) {
    const canvas = within(canvasElement)
    const search = await canvas.findByRole("searchbox", {
      name: "Search events",
    })
    await userEvent.type(search, "dentist")
    await expect(await canvas.findByText(/No events match/)).toBeVisible()
  },
}
