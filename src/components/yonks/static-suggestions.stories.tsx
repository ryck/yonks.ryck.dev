import type { Meta, StoryObj } from "@storybook/tanstack-react"

import { StaticSuggestions } from "./static-suggestions"

const meta = {
  title: "Yonks/StaticSuggestions",
  component: StaticSuggestions,
  parameters: { layout: "padded" },
} satisfies Meta<typeof StaticSuggestions>

export default meta
type Story = StoryObj<typeof meta>

/** What the prerendered page shows until the browser knows the date. */
export const Default: Story = {}
