import type { Page } from "@playwright/test"

import { addSuggestions, expect, openMenu, test } from "./fixtures"

/** Stores `n` events directly, then loads home. */
async function seed(page: Page, titles: string[]) {
  await page.goto("/")
  await page.evaluate((list) => {
    localStorage.setItem(
      "yonks:events",
      JSON.stringify(
        list.map((title, i) => ({
          id: `e${i}`,
          emoji: "🎉",
          title,
          date: `${2030 + i}-01-01T00:00:00`,
          unit: "days",
          color: "coral",
          createdAt: new Date().toISOString(),
        }))
      )
    )
  }, titles)
  await page.reload()
}

const NINE = [
  "Alpha",
  "Bravo",
  "Charlie",
  "Delta",
  "Echo",
  "Foxtrot",
  "Golf",
  "Hotel",
  "Café",
]

test.describe("keyboard", () => {
  // Single keys need a keyboard.
  test.skip(({ isMobile }) => isMobile)

  test("N opens a new event, ? the shortcuts", async ({ page }) => {
    await page.goto("/")
    await expect(page.getByRole("heading", { name: "Upcoming" })).toBeVisible()
    await page.keyboard.press("n")
    await expect(page.getByRole("dialog", { name: "New event" })).toBeVisible()
    // Typing in the dialog is typing, not shortcuts.
    await page.getByRole("textbox", { name: "Title" }).pressSequentially("?n")
    await expect(page.getByRole("textbox", { name: "Title" })).toHaveValue("?n")
    await page.keyboard.press("Escape")
    await expect(page.getByRole("dialog")).toHaveCount(0)

    await page.keyboard.press("?")
    const dialog = page.getByRole("dialog", { name: "Keyboard shortcuts" })
    await expect(dialog).toContainText("New event")
    await page.keyboard.press("Escape")
  })

  test("the New menu lists the shortcuts too", async ({ page }) => {
    await page.goto("/")
    await page.getByRole("button", { name: "More ways to add" }).click()
    await page.getByRole("menuitem", { name: "Keyboard shortcuts" }).click()
    await expect(
      page.getByRole("dialog", { name: "Keyboard shortcuts" })
    ).toBeVisible()
  })

  test("⌘K opens the commands, even while typing", async ({ page }) => {
    await seed(page, NINE)
    await page.keyboard.press("ControlOrMeta+k")
    const palette = page.getByRole("dialog", { name: "Commands" })
    await expect(palette).toBeVisible()
    await page.keyboard.type("new")
    await page.keyboard.press("Enter")
    // The palette closes, and the action's dialog has the focus.
    await expect(palette).toHaveCount(0)
    const dialog = page.getByRole("dialog", { name: "New event" })
    await expect(dialog).toBeVisible()
    await expect
      .poll(() => dialog.evaluate((el) => el.contains(document.activeElement)))
      .toBe(true)
    await page.keyboard.press("Escape")

    // From the search box too, and to it.
    await page.keyboard.press("ControlOrMeta+k")
    await page.keyboard.type("search")
    await page.keyboard.press("Enter")
    await expect(
      page.getByRole("searchbox", { name: "Search events" })
    ).toBeFocused()
    await page.keyboard.press("ControlOrMeta+k")
    await expect(palette).toBeVisible()
    await page.keyboard.press("ControlOrMeta+k")
    await expect(palette).toHaveCount(0)
  })

  test("the commands toggle the theme", async ({ page }) => {
    await page.goto("/")
    const dark = () =>
      page.evaluate(() => document.documentElement.classList.contains("dark"))
    const before = await dark()
    await page.keyboard.press("ControlOrMeta+k")
    await page.getByRole("option", { name: "Toggle theme" }).click()
    await expect.poll(dark).toBe(!before)
  })

  test("/ searches, Esc clears", async ({ page }) => {
    await seed(page, NINE)
    await expect(page.locator("main li")).toHaveCount(9)
    await page.keyboard.press("/")
    const search = page.getByRole("searchbox", { name: "Search events" })
    await expect(search).toBeFocused()
    await search.fill("cafe")
    await expect(page.locator("main li")).toHaveCount(1)
    await search.fill("zebra")
    await expect(page.getByText("No events match “zebra”.")).toBeVisible()
    await page.keyboard.press("Escape")
    await expect(search).toHaveValue("")
    await expect(page.locator("main li")).toHaveCount(9)
    await page.keyboard.press("Escape")
    await expect(search).not.toBeFocused()
  })
})

test("search shows from nine events on", async ({ page }) => {
  await seed(page, NINE.slice(0, 8))
  await expect(page.locator("main li")).toHaveCount(8)
  await expect(page.getByRole("searchbox")).toHaveCount(0)
  await seed(page, NINE)
  await expect(
    page.getByRole("searchbox", { name: "Search events" })
  ).toBeVisible()
})

test("the undo toast shows the event's emoji", async ({ page }) => {
  await addSuggestions(page, "Christmas")
  await openMenu(page, "Christmas")
  await page.getByRole("menuitem", { name: "Delete" }).click()
  const toast = page.locator("[data-sonner-toast]")
  await expect(toast).toContainText("🎄")
  await expect(toast).toContainText("Deleted “Christmas”")
})
