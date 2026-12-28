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

/**
 * A yearly event's "· 70th" follows its title's last word (or starts the next
 * line), never out at the card's far edge.
 */
async function ordinalFollowsTitle(canvasElement: HTMLElement, title: string) {
  const canvas = within(canvasElement)
  const ordinal = canvas.getByText(/^· \d+\w\w$/)
  const name = document.createRange()
  name.selectNodeContents(canvas.getByText(title))
  const last = [...name.getClientRects()].at(-1)!
  const at = ordinal.getBoundingClientRect()
  await expect(at.right).toBeLessThanOrEqual(
    canvas.getByRole("article").getBoundingClientRect().right
  )
  if (Math.abs(at.top - last.top) < 4) {
    await expect(at.left - last.right).toBeLessThan(16)
  } else {
    await expect(at.left - name.getBoundingClientRect().left).toBeLessThan(4)
  }
}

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
 * Bugs: on a phone, a long title was cut to one line and took a yearly
 * event's ordinal with it ("Mum's seventiet…"). Then, given its own box, the
 * ordinal sat at the card's far edge once the title wrapped. It follows the
 * title's last word now.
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
    await ordinalFollowsTitle(
      canvasElement,
      "Mum’s seventieth birthday party in Lisbon"
    )
    // The heading reads as one line of text: "… Lisbon · 70th".
    await expect(
      canvas.getByRole("heading", { name: /Lisbon/ })
    ).toHaveTextContent("Mum’s seventieth birthday party in Lisbon · 70th")
  },
}

/**
 * The screenshot that found it: a title that wraps to a second line put its
 * "· 71st" at the card's far edge, a gap away from the words.
 */
export const YearlyTitleWrapsOnAPhone: Story = {
  decorators: [phone],
  args: {
    event: {
      id: "grandparents",
      emoji: "💍",
      title: "Grandma and Grandad’s wedding",
      date: "1955-06-18T00:00:00",
      unit: "days",
      color: "#db2777",
      repeat: "yearly",
    },
  },
  async play({ canvasElement }) {
    const canvas = within(canvasElement)
    // It does wrap, or this proves nothing.
    const name = document.createRange()
    name.selectNodeContents(canvas.getByText(/wedding$/))
    await expect(
      new Set([...name.getClientRects()].map((r) => Math.round(r.top))).size
    ).toBeGreaterThan(1)
    await ordinalFollowsTitle(canvasElement, "Grandma and Grandad’s wedding")
  },
}

/**
 * The longest title there can be (80 characters) on a phone: cut after three
 * lines, inside the card. The ordinal may go with the cut there, but the
 * heading still says it, for screen readers.
 */
export const LongestYearlyTitleOnAPhone: Story = {
  decorators: [phone],
  args: {
    event: {
      id: "longest",
      emoji: "🎉",
      title:
        "The annual family reunion picnic at the lake house with all the cousins and dogs",
      date: "1990-08-12T00:00:00",
      unit: "days",
      color: "#0891b2",
      repeat: "yearly",
    },
  },
  async play({ canvasElement }) {
    const canvas = within(canvasElement)
    const heading = canvas.getByRole("heading", { name: /reunion/ })
    await expect(heading).toHaveTextContent(/dogs · \d+\w\w$/)
    // Three lines at most, and inside the card.
    const lineHeight = Number.parseFloat(getComputedStyle(heading).lineHeight)
    const box = heading.getBoundingClientRect()
    await expect(box.height).toBeLessThanOrEqual(lineHeight * 3 + 1)
    await expect(box.right).toBeLessThanOrEqual(
      canvas.getByRole("article").getBoundingClientRect().right
    )
  },
}
