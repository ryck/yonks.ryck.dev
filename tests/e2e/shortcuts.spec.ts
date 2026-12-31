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
  // The events come from storage, so they show once the app has started,
  // and its shortcuts with it: before then, a key press goes nowhere
  await expect(page.getByText(titles[0]!).first()).toBeVisible()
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

// The desktop device says it's Windows, so Mod+K is Ctrl+K, on any machine.

/** An element's background colour, read in the page. */
const background = (element: Element) =>
  getComputedStyle(element).backgroundColor

test.describe("keyboard", () => {
  // Single keys need a keyboard.
  test.skip(({ isMobile }) => isMobile)

  test("N then E opens a new event, ? the shortcuts", async ({ page }) => {
    await page.goto("/")
    await expect(page.getByRole("heading", { name: "Upcoming" })).toBeVisible()
    await page.keyboard.press("n")
    await page.keyboard.press("e")
    await expect(page.getByRole("dialog", { name: "New event" })).toBeVisible()
    // Typing in the dialog is typing, not shortcuts.
    const title = page.getByRole("textbox", { name: "Title" })
    await title.pressSequentially("ne?tt")
    await expect(title).toHaveValue("ne?tt")
    await page.keyboard.press("Escape")
    await expect(page.getByRole("dialog")).toHaveCount(0)

    await page.keyboard.press("?")
    const dialog = page.getByRole("dialog", { name: "Keyboard shortcuts" })
    await expect(dialog).toContainText("New event")
    await expect(dialog).toContainText("Import events")
    // With no events, nothing to export or search, so no shortcuts for them.
    await expect(dialog).not.toContainText("Export events")
    await expect(dialog).not.toContainText("Search events")
    await page.keyboard.press("Escape")
  })

  test("T then T toggles the theme, V then S goes to the suggestions", async ({
    page,
  }) => {
    await page.goto("/")
    await expect(page.getByRole("heading", { name: "Upcoming" })).toBeVisible()
    const dark = () =>
      page.evaluate(() => document.documentElement.classList.contains("dark"))
    const before = await dark()
    await page.keyboard.press("t")
    await page.keyboard.press("t")
    await expect.poll(dark).toBe(!before)
    await page.keyboard.press("v")
    await page.keyboard.press("s")
    await expect(page).toHaveURL("/suggestions")
  })

  test("E then E exports, I then E imports", async ({ page }) => {
    await addSuggestions(page, "Christmas")
    // The shortcuts register just after the cards appear: a person is never
    // that quick, but a test is, so it tries again until they're in.
    await expect(async () => {
      const download = page.waitForEvent("download", { timeout: 1000 })
      await page.keyboard.press("e")
      await page.keyboard.press("e")
      expect((await download).suggestedFilename()).toMatch(/^yonks-.+\.json$/)
    }).toPass()
    const chooser = page.waitForEvent("filechooser")
    await page.keyboard.press("i")
    await page.keyboard.press("e")
    await chooser
  })

  test("the arrow keys move through the commands", async ({ page }) => {
    await page.goto("/")
    await expect(page.getByRole("heading", { name: "Upcoming" })).toBeVisible()
    await page.keyboard.press("Control+k")
    await expect(page.getByPlaceholder("Type a command…")).toBeFocused()
    const selected = page.getByRole("option", { selected: true })
    await expect(selected).toContainText("New event")
    await page.keyboard.press("ArrowDown")
    await expect(selected).toContainText("Suggestions")
    await page.keyboard.press("ArrowDown")
    await expect(selected).toContainText("Import events")
    await page.keyboard.press("ArrowUp")
    await expect(selected).toContainText("Suggestions")
    await page.keyboard.press("Enter")
    await expect(page).toHaveURL("/suggestions")
  })

  test("the shortcuts work on the suggestions page too", async ({ page }) => {
    await page.goto("/suggestions")
    await expect(page.getByRole("heading", { name: "Upcoming" })).toBeVisible()
    await page.keyboard.press("?")
    const shortcuts = page.getByRole("dialog", { name: "Keyboard shortcuts" })
    await expect(shortcuts).toContainText("New event")
    // No search box here, so no search shortcut.
    await expect(shortcuts).not.toContainText("Search events")
    await page.keyboard.press("Escape")
    await expect(shortcuts).toHaveCount(0)

    await page.keyboard.press("Control+k")
    await expect(page.getByRole("dialog", { name: "Commands" })).toBeVisible()
    await expect(
      page.getByRole("option", { name: /Search events/ })
    ).toHaveCount(0)
    await page.keyboard.press("Escape")
    await expect(page.getByRole("dialog")).toHaveCount(0)

    // A new event from here opens on the home page.
    await page.keyboard.press("n")
    await page.keyboard.press("e")
    await expect(page).toHaveURL("/")
    await expect(page.getByRole("dialog", { name: "New event" })).toBeVisible()
  })

  test("the selected command shows in dark mode", async ({ page }) => {
    await page.goto("/")
    await page.evaluate(() => document.documentElement.classList.add("dark"))
    await expect(page.getByRole("heading", { name: "Upcoming" })).toBeVisible()
    await page.keyboard.press("Control+k")
    await expect(page.getByPlaceholder("Type a command…")).toBeFocused()
    await page.keyboard.press("ArrowDown")
    const item = await page
      .getByRole("option", { selected: true })
      .evaluate(background)
    const popup = await page.getByRole("dialog").evaluate(background)
    expect(item).not.toBe(popup)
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
    await page.keyboard.press("Control+k")
    const palette = page.getByRole("dialog", { name: "Commands" })
    await expect(page.getByPlaceholder("Type a command…")).toBeFocused()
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
    await page.keyboard.press("Control+k")
    await expect(page.getByPlaceholder("Type a command…")).toBeFocused()
    await page.keyboard.type("search")
    await page.keyboard.press("Enter")
    await expect(
      page.getByRole("searchbox", { name: "Search events" })
    ).toBeFocused()
    await page.keyboard.press("Control+k")
    await expect(palette).toBeVisible()
    // While it's open, the page's shortcuts sleep: Esc closes it.
    await page.keyboard.press("Escape")
    await expect(palette).toHaveCount(0)
  })

  test("the commands toggle the theme", async ({ page }) => {
    await page.goto("/")
    const dark = () =>
      page.evaluate(() => document.documentElement.classList.contains("dark"))
    const before = await dark()
    await page.keyboard.press("Control+k")
    await page.getByRole("option", { name: "Toggle theme" }).click()
    await expect.poll(dark).toBe(!before)
  })

  test("/ searches, Esc clears", async ({ page }) => {
    await seed(page, NINE)
    await expect(page.getByRole("main").getByRole("listitem")).toHaveCount(9)
    await page.keyboard.press("/")
    const search = page.getByRole("searchbox", { name: "Search events" })
    await expect(search).toBeFocused()
    await search.fill("cafe")
    await expect(page.getByRole("main").getByRole("listitem")).toHaveCount(1)
    await search.fill("zebra")
    await expect(page.getByText("No events match “zebra”.")).toBeVisible()
    await page.keyboard.press("Escape")
    await expect(search).toHaveValue("")
    await expect(page.getByRole("main").getByRole("listitem")).toHaveCount(9)
    await page.keyboard.press("Escape")
    await expect(search).not.toBeFocused()
  })
})

test("search shows from nine events on", async ({ page }) => {
  await seed(page, NINE.slice(0, 8))
  await expect(page.getByRole("main").getByRole("listitem")).toHaveCount(8)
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
  const toast = page
    .getByRole("region", { name: /Notifications/ })
    .getByRole("listitem")
  await expect(toast).toContainText("🎄")
  await expect(toast).toContainText("Deleted “Christmas”")
})
