import type { Meta, StoryObj } from "@storybook/tanstack-react"
import { expect, userEvent, within } from "storybook/test"

import { ThemeToggle } from "./theme-toggle"

const meta = {
  title: "Chrome/ThemeToggle",
  component: ThemeToggle,
} satisfies Meta<typeof ThemeToggle>

export default meta
type Story = StoryObj<typeof meta>

/** Switches between light and dark, and back. */
export const Default: Story = {
  async play({ canvasElement }) {
    const html = document.documentElement
    const dark = html.classList.contains("dark")
    const button = within(canvasElement).getByRole("button")
    await userEvent.click(button)
    await expect(html.classList.contains("dark")).toBe(!dark)
    await userEvent.click(button)
    await expect(html.classList.contains("dark")).toBe(dark)
  },
}
