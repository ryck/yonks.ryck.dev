import type { Meta, StoryObj } from "@storybook/tanstack-react"
import { expect, fn, userEvent, waitFor, within } from "storybook/test"

import { getEvents } from "@/lib/store"

import { SuggestionsCard } from "./suggestions-card"

const meta = {
  title: "Yonks/SuggestionsCard",
  component: SuggestionsCard,
  parameters: { layout: "padded" },
  args: {
    title: "Nothing counted yet",
    description: "Start from a suggestion, or add your own.",
    onAdded: fn(),
  },
} satisfies Meta<typeof SuggestionsCard>

export default meta
type Story = StoryObj<typeof meta>

/** As the home page shows it on a first visit. Adding one stores it. */
export const FirstVisit: Story = {
  async play({ args, canvasElement }) {
    const canvas = within(canvasElement)
    const add = await canvas.findAllByRole("button", { name: /Add$/ })
    await userEvent.click(add[0])
    await waitFor(() => expect(getEvents()).toHaveLength(1))
    await expect(args.onAdded).toHaveBeenCalledOnce()
  },
}
