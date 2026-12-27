import type { Meta, StoryObj } from "@storybook/tanstack-react"
import { expect, fn, screen, userEvent, waitFor, within } from "storybook/test"

import { CommandPalette } from "./command-palette"

const meta = {
  title: "Yonks/CommandPalette",
  component: CommandPalette,
  args: {
    open: true,
    onOpenChange: fn(),
    onNew: fn(),
    onImport: fn(),
    onShortcuts: fn(),
    canExport: true,
  },
} satisfies Meta<typeof CommandPalette>

export default meta
type Story = StoryObj<typeof meta>

export const Open: Story = {}

/** On the home page with enough events to search. */
export const WithSearch: Story = { args: { onSearch: fn() } }

export const NothingToExport: Story = { args: { canExport: false } }

/** Types to filter, then runs the one left with Enter, once it's closed. */
export const RunACommand: Story = {
  async play({ args }) {
    const dialog = within(await screen.findByRole("dialog"))
    const input = dialog.getByPlaceholderText("Type a command…")
    await waitFor(() => expect(input).toHaveFocus())
    await userEvent.type(input, "import{Enter}")
    await expect(args.onOpenChange).toHaveBeenCalledWith(false)
  },
}

/**
 * Bug: the arrow keys seemed not to work in dark mode. They did, but the
 * selected command's background was the palette's own colour (--muted is
 * --popover there), so the selection couldn't be seen.
 */
export const SelectionInDarkMode: Story = {
  globals: { theme: "dark" },
  async play() {
    const dialog = await screen.findByRole("dialog")
    const input = within(dialog).getByPlaceholderText("Type a command…")
    await waitFor(() => expect(input).toHaveFocus())
    await userEvent.keyboard("{ArrowDown}{ArrowDown}")
    const selected = dialog.querySelector("[data-selected=true]")!
    await expect(selected).toHaveTextContent("Import events")
    const surface = dialog.querySelector("[data-slot=dialog-content]") ?? dialog
    await expect(getComputedStyle(selected).backgroundColor).not.toBe(
      getComputedStyle(surface).backgroundColor
    )
  },
}
