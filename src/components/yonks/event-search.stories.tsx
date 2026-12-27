import type { Meta, StoryObj } from "@storybook/tanstack-react"
import { useRef, useState } from "react"
import { expect, userEvent, within } from "storybook/test"

import { EventSearch } from "./event-search"

/** The search box with its own state, as the home page holds it. */
function Search({ initial = "" }: { initial?: string }) {
  const [value, setValue] = useState(initial)
  const ref = useRef<HTMLInputElement>(null)
  return (
    <div className="w-80">
      <EventSearch value={value} onChange={setValue} inputRef={ref} />
    </div>
  )
}

const meta = {
  title: "Yonks/EventSearch",
  component: Search,
} satisfies Meta<typeof Search>

export default meta
type Story = StoryObj<typeof meta>

/** Shows `/`, the key that focuses it. */
export const Empty: Story = {}

/** Esc clears it first, then leaves the box. */
export const EscapeClears: Story = {
  args: { initial: "birthday" },
  async play({ canvasElement }) {
    const box = within(canvasElement).getByRole("searchbox", {
      name: "Search events",
    })
    await userEvent.click(box)
    await userEvent.keyboard("{Escape}")
    await expect(box).toHaveValue("")
    await expect(box).toHaveFocus()
    await userEvent.keyboard("{Escape}")
    await expect(box).not.toHaveFocus()
  },
}
