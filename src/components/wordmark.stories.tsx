import type { Meta, StoryObj } from "@storybook/tanstack-react"

import { MarkIcon } from "./mark-icon"
import { Wordmark } from "./wordmark"

const meta = {
  title: "Chrome/Wordmark",
  component: Wordmark,
} satisfies Meta<typeof Wordmark>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** The mark alone, as the favicon and app icons use it. */
export const Mark: Story = {
  render: () => <MarkIcon aria-hidden className="size-16" />,
}
