import type { Meta, StoryObj } from "@storybook/tanstack-react"

import { page } from "../../../.storybook/router"
import { Route } from "@/routes/suggestions"

const meta = {
  title: "Pages/Suggestions",
  parameters: { layout: "fullscreen", ...page(Route) },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
