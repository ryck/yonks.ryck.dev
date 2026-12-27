import type { Meta, StoryObj } from "@storybook/tanstack-react"
import { expect, fn, userEvent, within } from "storybook/test"

import { SUGGESTIONS } from "@/data/suggestions"

import { Suggestions } from "./suggestions"

const meta = {
  title: "Yonks/Suggestions",
  component: Suggestions,
  parameters: { layout: "padded" },
  args: {
    added: new Set<string>(),
    now: new Date(2026, 11, 28, 12),
    onAdd: fn(),
    className: "grid gap-3 sm:grid-cols-2",
  },
} satisfies Meta<typeof Suggestions>

export default meta
type Story = StoryObj<typeof meta>

/** Upcoming and since, each counted from a fixed day. */
export const Default: Story = {
  async play({ args, canvasElement }) {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getAllByRole("button", { name: /Add$/ })[0])
    await expect(args.onAdd).toHaveBeenCalledOnce()
  },
}

/** Those already added drop out. */
export const SomeAdded: Story = {
  args: { added: new Set(SUGGESTIONS.slice(0, 4).map((s) => s.id)) },
}
