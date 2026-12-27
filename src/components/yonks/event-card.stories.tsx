import type { Decorator, Meta, StoryObj } from "@storybook/tanstack-react"
import { expect, fn, within } from "storybook/test"

import { EventCard } from "./event-card"

/** Noon on 28 December 2026, so every count is the same each run. */
const now = new Date(2026, 11, 28, 12)

/** A phone's column: 375px wide, less the page's padding. */
const phone: Decorator = (Story) => (
  <div className="w-[327px]">
    <Story />
  </div>
)

/** A card in the two-column desktop grid. */
const desktop: Decorator = (Story) => (
  <div className="w-[480px]">
    <Story />
  </div>
)

const meta = {
  title: "Yonks/EventCard",
  component: EventCard,
  decorators: [desktop],
  args: {
    now,
    onEdit: fn(),
    onDelete: fn(),
    event: {
      id: "christmas",
      emoji: "🎄",
      title: "Christmas",
      date: "2027-12-25T00:00:00",
      unit: "days",
      color: "coral",
    },
  },
} satisfies Meta<typeof EventCard>

export default meta
type Story = StoryObj<typeof meta>

export const Until: Story = {}

export const Since: Story = {
  args: {
    event: {
      id: "moon",
      emoji: "🌕",
      title: "Moon landing",
      date: "1969-07-20T21:17:00",
      unit: "combined",
      color: "teal",
    },
  },
}

/** A colour of your own: its gradient comes from the one hex. */
export const CustomColour: Story = {
  args: {
    event: { ...meta.args.event, color: "#2f6fc4", unit: "weeks" },
  },
}

/** A yearly event on its day. */
export const Today: Story = {
  args: {
    event: {
      id: "anniversary",
      emoji: "💍",
      title: "Anniversary",
      date: "2021-12-28T00:00:00",
      unit: "days",
      color: "pink",
      repeat: "yearly",
    },
  },
}

/** As the suggestions show them: the whole card adds it. */
export const Suggestion: Story = {
  args: { onEdit: undefined, onDelete: undefined, onAdd: fn() },
}

/** The dialog's preview before a date is picked. */
export const NoDate: Story = {
  args: {
    onEdit: undefined,
    onDelete: undefined,
    event: { ...meta.args.event, title: "", date: "" },
  },
}

/**
 * Bug: on a phone, a long count ran under the card's menu and was cut
 * ("30,209,937 minut"). The count now shrinks a step on a narrow card, and
 * the unit drops under the figure when it still won't fit.
 */
export const LongCountOnAPhone: Story = {
  decorators: [phone],
  args: {
    event: {
      id: "moon",
      emoji: "🌕",
      title: "Moon landing",
      date: "1969-07-20T21:17:00",
      unit: "minutes",
      color: "teal",
    },
  },
  async play({ canvasElement }) {
    const canvas = within(canvasElement)
    const count = canvas.getByRole("button", {
      name: /minutes: in other units/,
    })
    const menu = canvas.getByRole("button", {
      name: "Options for Moon landing",
    })
    // Every part of the count stays clear of the menu, so none of it is cut.
    const edge = menu.getBoundingClientRect().left
    // The text's own box, not the button's: the button fills its column.
    const text = document.createRange()
    text.selectNodeContents(count)
    await expect(text.getBoundingClientRect().right).toBeLessThanOrEqual(edge)
  },
}

/**
 * Bug: on a phone, a long title was cut to one line and took a yearly
 * event's ordinal with it ("Mum's seventiet…"). Titles now get two lines, and
 * the ordinal sits outside the cut, on the last line.
 */
export const LongYearlyTitleOnAPhone: Story = {
  decorators: [phone],
  args: {
    event: {
      id: "mum",
      emoji: "🎂",
      title: "Mum’s seventieth birthday party in Lisbon",
      date: "1957-01-06T00:00:00",
      unit: "days",
      color: "#7c3aed",
      repeat: "yearly",
    },
  },
  async play({ canvasElement }) {
    const canvas = within(canvasElement)
    const ordinal = canvas.getByText("· 70th")
    await expect(ordinal).toBeVisible()
    // On the card, not cut off at its edge.
    const card = canvas.getByRole("article").getBoundingClientRect()
    await expect(ordinal.getBoundingClientRect().right).toBeLessThanOrEqual(
      card.right
    )
    // The heading reads as one line of text: "… Lisbon · 70th".
    await expect(
      canvas.getByRole("heading", { name: /Lisbon/ })
    ).toHaveTextContent("Mum’s seventieth birthday party in Lisbon · 70th")
  },
}
