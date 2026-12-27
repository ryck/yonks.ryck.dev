import type { Meta, StoryObj } from "@storybook/tanstack-react"
import { expect, within } from "storybook/test"

import { NotFound } from "./not-found"

const meta = {
  title: "Pages/NotFound",
  component: NotFound,
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof NotFound>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  async play({ canvasElement }) {
    const home = within(canvasElement).getByRole("link", { name: "Home" })
    await expect(home).toHaveAttribute("href", "/")
  },
}
