import type { Meta, StoryObj } from "@storybook/tanstack-react"
import { expect, screen, userEvent, waitFor, within } from "storybook/test"

import { SiteHeader } from "./site-header"

const meta = {
  title: "Chrome/SiteHeader",
  component: SiteHeader,
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof SiteHeader>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** The wordmark's tooltip defines the word. */
export const Definition: Story = {
  async play({ canvasElement }) {
    await userEvent.hover(within(canvasElement).getByRole("link"))
    const definition = await screen.findByText(/A very long time/)
    // Once it has faded in.
    await waitFor(() => expect(definition).toBeVisible())
  },
}
