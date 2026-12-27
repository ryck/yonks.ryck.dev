import type { Meta, StoryObj } from "@storybook/tanstack-react"

import { SiteFooter } from "./site-footer"

const meta = {
  title: "Chrome/SiteFooter",
  component: SiteFooter,
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof SiteFooter>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
