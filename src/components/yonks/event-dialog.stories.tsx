import type { Meta, StoryObj } from "@storybook/tanstack-react"
import { expect, fn, screen, userEvent, within } from "storybook/test"

import { EventDialog } from "./event-dialog"

const moon = {
  emoji: "🌕",
  title: "Moon landing",
  date: "1969-07-20T21:17:00",
  unit: "combined",
  color: "teal",
  notes: "One small step",
} as const

const meta = {
  title: "Yonks/EventDialog",
  component: EventDialog,
  args: { open: true, onOpenChange: fn(), onSave: fn() },
} satisfies Meta<typeof EventDialog>

export default meta
type Story = StoryObj<typeof meta>

/** A new event: the preview fills in as you type. */
export const New: Story = {
  async play({ args }) {
    const dialog = within(await screen.findByRole("dialog"))
    await userEvent.type(dialog.getByLabelText("Title"), "Launch")
    // The live preview shows the title as it's typed.
    await expect(dialog.getAllByText("Launch").length).toBeGreaterThan(0)
    // The date starts on today, so it saves straight away.
    await userEvent.click(dialog.getByRole("button", { name: "Add" }))
    await expect(args.onSave).toHaveBeenCalledWith(
      expect.objectContaining({ title: "Launch" })
    )
  },
}

export const Edit: Story = {
  args: { initial: moon },
  async play({ args }) {
    const dialog = within(await screen.findByRole("dialog"))
    await expect(dialog.getByLabelText("Title")).toHaveValue("Moon landing")
    await userEvent.click(dialog.getByRole("button", { name: "Save" }))
    await expect(args.onSave).toHaveBeenCalledWith(
      expect.objectContaining({ title: "Moon landing", date: moon.date })
    )
  },
}

/** Opened from a share link: filled in, but a new event. */
export const FromAShareLink: Story = {
  args: { template: { ...moon, title: "Mum’s birthday", repeat: "yearly" } },
}
