import type { Meta, StoryObj } from "@storybook/tanstack-react"

import { Keys } from "./keys"

const meta = {
  title: "Chrome/Keys",
  component: Keys,
  args: { hotkey: "Mod+K" },
} satisfies Meta<typeof Keys>

export default meta
type Story = StoryObj<typeof meta>

/** ⌘ K on a Mac, Ctrl K elsewhere. */
export const Chord: Story = {}

/** A sequence, as the palette shows it. */
export const Sequence: Story = { args: { hotkey: ["N", "E"] } }

/** The same, as the shortcuts dialog spells it out. */
export const SequenceWithThen: Story = {
  // oxlint-disable-next-line unicorn/no-thenable -- the prop's name
  args: { hotkey: ["E", "E"], then: true },
}
