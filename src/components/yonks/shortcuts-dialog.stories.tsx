import type { Meta, StoryObj } from "@storybook/tanstack-react"
import { expect, fn, screen, waitFor, within } from "storybook/test"

import { ShortcutsDialog } from "./shortcuts-dialog"

const meta = {
  title: "Yonks/ShortcutsDialog",
  component: ShortcutsDialog,
  args: { open: true, onOpenChange: fn() },
} satisfies Meta<typeof ShortcutsDialog>

export default meta
type Story = StoryObj<typeof meta>

/**
 * Every shortcut that works here, from src/lib/app-hotkeys.ts. With no events
 * there's nothing to export, so that one isn't listed.
 */
export const Open: Story = {
  async play() {
    const dialog = within(await screen.findByRole("dialog"))
    // Once it has faded in.
    await waitFor(() => expect(dialog.getByText("New event")).toBeVisible())
    await expect(dialog.getByText("Import events")).toBeVisible()
    await expect(dialog.queryByText("Export events")).toBeNull()
  },
}
