import type { Page } from "@playwright/test"

import { expect, test } from "./fixtures"

// By date: Alpha, Bravo, Delta to come, then Charlie, past. By tint: coral,
// amber, teal, sky.
const EVENTS = [
  ["Alpha", "2031-01-10", "amber"],
  ["Bravo", "2031-06-01", "sky"],
  ["Charlie", "2020-03-01", "coral"],
  ["Delta", "2032-02-02", "teal"],
]

async function seed(page: Page) {
  await page.goto("/")
  await page.evaluate((list) => {
    localStorage.setItem(
      "yonks:events",
      JSON.stringify(
        list.map(([title, date, color], i) => ({
          id: `e${i}`,
          emoji: "⭐",
          title,
          date: `${date}T00:00:00`,
          unit: "days",
          color,
          createdAt: "2026-01-01T00:00:00.000Z",
        }))
      )
    )
  }, EVENTS)
  await page.reload()
  // The cards come from storage, after hydration: the shortcuts are on.
  await expect(titles(page)).toHaveCount(EVENTS.length)
}

const titles = (page: Page) =>
  page.getByRole("main").getByRole("listitem").getByRole("heading")

/**
 * Picks Bravo up by keyboard, moves it one place back and drops it, waiting
 * at each step for what a screen reader hears.
 */
async function moveBravoFirst(page: Page) {
  const heard = (text: string) =>
    expect(page.getByRole("status").filter({ hasText: text })).toHaveCount(1)
  await page.getByRole("button", { name: "Move Bravo" }).focus()
  await page.keyboard.press("Space")
  await heard("Grabbed Bravo, position 2 of 4.")
  // One place back, whichever way the grid runs.
  const wide = (page.viewportSize()?.width ?? 0) >= 640
  await page.keyboard.press(wide ? "ArrowLeft" : "ArrowUp")
  await heard("Bravo, position 1 of 4.")
  await page.keyboard.press("Space")
  await heard("Dropped Bravo at position 1 of 4.")
}

async function sortBy(page: Page, label: string) {
  await page
    .getByRole("tablist", { name: "Sort" })
    .getByRole("tab", { name: label })
    .click()
}

/** The sort tab that's selected. */
const selected = (page: Page, label: string) =>
  page.getByRole("tab", { name: label, selected: true })

test("sorts by date, by title, and back", async ({ page }) => {
  await seed(page)
  await expect(titles(page)).toHaveText(["Alpha", "Bravo", "Delta", "Charlie"])
  await sortBy(page, "A–Z")
  await expect(titles(page)).toHaveText(["Alpha", "Bravo", "Charlie", "Delta"])
  await page.reload()
  await expect(selected(page, "A–Z")).toBeVisible()
  await expect(titles(page)).toHaveText(["Alpha", "Bravo", "Charlie", "Delta"])
  await sortBy(page, "Date")
  await expect(titles(page)).toHaveText(["Alpha", "Bravo", "Delta", "Charlie"])
})

test("sorts by tint, round the colour wheel", async ({ page }) => {
  await seed(page)
  await sortBy(page, "Tint")
  // Coral, amber, teal, sky.
  await expect(titles(page)).toHaveText(["Charlie", "Alpha", "Delta", "Bravo"])
})

test("a card dragged by its grip keeps its place, as Custom", async ({
  page,
}) => {
  await seed(page)
  const grip = page.getByRole("button", { name: "Move Delta" })
  const target = page.getByRole("article").filter({ hasText: "Alpha" })
  await target.scrollIntoViewIfNeeded()
  const from = (await grip.boundingBox())!
  const to = (await target.boundingBox())!
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2)
  await page.mouse.down()
  await page.mouse.move(from.x + 10, from.y + 10, { steps: 5 })
  await page.mouse.move(to.x + to.width / 3, to.y + to.height / 2, {
    steps: 20,
  })
  await page.mouse.up()

  await expect(titles(page).first()).toHaveText("Delta")
  await expect(selected(page, "Custom")).toBeVisible()
  await page.reload()
  await expect(titles(page)).toHaveText(["Delta", "Alpha", "Bravo", "Charlie"])
})

test("a card moves by keyboard too", async ({ page }) => {
  await seed(page)
  await moveBravoFirst(page)
  await expect(titles(page)).toHaveText(["Bravo", "Alpha", "Delta", "Charlie"])
})

test("going back to the old order, from the toast", async ({ page }) => {
  await seed(page)
  await moveBravoFirst(page)
  await page
    .getByRole("region", { name: /Notifications/ })
    .getByRole("button", { name: "Undo" })
    .click()
  await expect(selected(page, "Date")).toBeVisible()
  await expect(titles(page)).toHaveText(["Alpha", "Bravo", "Delta", "Charlie"])
})

test("S then a letter sorts", async ({ page }) => {
  await seed(page)
  await page.keyboard.press("s")
  await page.keyboard.press("t")
  await expect(selected(page, "Tint")).toBeVisible()
  await expect(titles(page)).toHaveText(["Charlie", "Alpha", "Delta", "Bravo"])
  await page.keyboard.press("s")
  await page.keyboard.press("a")
  await expect(selected(page, "A–Z")).toBeVisible()
  await page.keyboard.press("s")
  await page.keyboard.press("c")
  await expect(selected(page, "Custom")).toBeVisible()
  await page.keyboard.press("s")
  await page.keyboard.press("d")
  await expect(selected(page, "Date")).toBeVisible()
})

test("from another page, a sort shortcut sorts and goes home", async ({
  page,
}) => {
  await seed(page)
  await page.goto("/suggestions")
  // Hydrated: the groups render only then.
  await expect(page.getByRole("heading", { name: "Upcoming" })).toBeVisible()
  await page.keyboard.press("s")
  await page.keyboard.press("a")
  await expect(page).toHaveURL(/\/$/)
  await expect(selected(page, "A–Z")).toBeVisible()
})

test("the palette sorts too", async ({ page }) => {
  await seed(page)
  await page.keyboard.press("Control+k")
  await page.getByPlaceholder("Type a command…").fill("tint")
  await page
    .getByRole("dialog", { name: "Commands" })
    .getByRole("option", { name: /Sort by tint/ })
    .click()
  await expect(selected(page, "Tint")).toBeVisible()
})

test("each tab's tooltip names its shortcut", async ({ page, isMobile }) => {
  test.skip(isMobile, "No hover on a phone.")
  await seed(page)
  await page.getByRole("tab", { name: "Tint" }).hover()
  // Base UI's tooltip has no role: found by its text.
  const tip = page.getByText("Sort by tint")
  await expect(tip).toBeVisible()
  await expect(tip).toContainText(/S\s*T$/)
})
