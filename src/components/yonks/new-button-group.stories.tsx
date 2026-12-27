import type { Meta, StoryObj } from "@storybook/tanstack-react"
import { expect, fn, screen, userEvent, within } from "storybook/test"

import { NewButtonGroup } from "./new-button-group"

const meta = {
  title: "Yonks/NewButtonGroup",
  component: NewButtonGroup,
  args: { onNew: fn(), canExport: true },
} satisfies Meta<typeof NewButtonGroup>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  async play({ args, canvasElement }) {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole("button", { name: /^New/ }))
    await expect(args.onNew).toHaveBeenCalled()
  },
}

/** The menu: import, export and the shortcuts. */
export const Menu: Story = {
  async play({ canvasElement }) {
    const canvas = within(canvasElement)
    await userEvent.click(
      canvas.getByRole("button", { name: "More ways to add" })
    )
    const menu = within(await screen.findByRole("menu"))
    await expect(menu.getByRole("menuitem", { name: /Export/ })).toBeEnabled()
  },
}

/** With no events there's nothing to export. */
export const NothingToExport: Story = {
  args: { canExport: false },
  async play({ canvasElement }) {
    const canvas = within(canvasElement)
    await userEvent.click(
      canvas.getByRole("button", { name: "More ways to add" })
    )
    const menu = within(await screen.findByRole("menu"))
    await expect(
      menu.getByRole("menuitem", { name: /Export/ })
    ).toHaveAttribute("aria-disabled", "true")
  },
}
