import type { Page } from "@playwright/test"

import { expect, test } from "./fixtures"

// The calendar's week and the clock follow the browser's language and region;
// the text stays English.

async function seed(page: Page) {
  await page.goto("/")
  await page.evaluate(() =>
    localStorage.setItem(
      "yonks:events",
      JSON.stringify([
        {
          id: "launch",
          emoji: "🚀",
          title: "Launch",
          date: "2031-03-15T14:30:00",
          unit: "days",
          color: "amber",
          createdAt: "2026-01-01T00:00:00.000Z",
        },
      ])
    )
  )
  await page.reload()
  // The card comes from storage, after hydration.
  await expect(page.getByRole("main").getByRole("listitem")).toHaveCount(1)
}

/** Home, once hydrated: the suggestions' groups render only then. */
async function home(page: Page) {
  await page.goto("/")
  await expect(page.getByRole("heading", { name: "Upcoming" })).toBeVisible()
}

/** The calendar's first day: its name starts with the weekday. */
const firstDay = (page: Page) =>
  page.getByRole("grid").getByRole("gridcell").first()

async function openNew(page: Page) {
  await page.getByRole("button", { name: "New", exact: true }).click()
  return page.getByRole("dialog", { name: "New event" })
}

test.describe("in American English", () => {
  test.use({ locale: "en-US" })

  test("the week starts on Sunday", async ({ page }) => {
    await home(page)
    const dialog = await openNew(page)
    await dialog.getByRole("button", { name: "Date" }).click()
    await expect(firstDay(page)).toHaveAccessibleName(/^Sunday,/)
  })

  test("times are on a 12-hour clock", async ({ page }) => {
    await seed(page)
    const card = page.getByRole("main").getByRole("listitem")
    await expect(card).toContainText(/Sat, Mar 15, 2031, 2:30\sPM/)
    const dialog = await openNew(page)
    await expect(dialog.getByRole("button", { name: /Time/ })).toContainText(
      /12:00\sAM/
    )
  })
})

test.describe("in British English", () => {
  test.use({ locale: "en-GB" })

  test("the week starts on Monday", async ({ page }) => {
    await home(page)
    const dialog = await openNew(page)
    await dialog.getByRole("button", { name: "Date" }).click()
    await expect(firstDay(page)).toHaveAccessibleName(/^Monday,/)
  })

  test("times are on a 24-hour clock", async ({ page }) => {
    await seed(page)
    const card = page.getByRole("main").getByRole("listitem")
    await expect(card).toContainText(/Sat,? 15 Mar 2031, 14:30/)
    const dialog = await openNew(page)
    await expect(dialog.getByRole("button", { name: /Time/ })).toContainText(
      "00:00"
    )
  })
})

// Chrome can ask sites for American English while it formats dates the
// British way: the formats win.
test.describe("British formats, asking for American English", () => {
  test.use({ locale: "en-GB" })

  test("a 24-hour clock and Monday first", async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "languages", {
        get: () => ["en-US", "en", "es"],
      })
      Object.defineProperty(navigator, "language", { get: () => "en-US" })
    })
    await seed(page)
    const card = page.getByRole("main").getByRole("listitem")
    await expect(card).toContainText(/14:30/)
    const dialog = await openNew(page)
    await expect(dialog.getByRole("button", { name: /Time/ })).toContainText(
      "00:00"
    )
    await dialog.getByRole("button", { name: "Date" }).click()
    await expect(firstDay(page)).toHaveAccessibleName(/^Monday,/)
  })
})

test.describe("in German", () => {
  test.use({ locale: "de-DE" })

  test("German conventions, in English", async ({ page }) => {
    await seed(page)
    const card = page.getByRole("main").getByRole("listitem")
    await expect(card).toContainText(/Sat,? 15 Mar 2031, 14:30/)
    // Counts grouped the German way: more than 1.000 days to go.
    await expect(card).toContainText(/\d\.\d{3} days/)
    const dialog = await openNew(page)
    await dialog.getByRole("button", { name: "Date" }).click()
    await expect(firstDay(page)).toHaveAccessibleName(/^Monday,/)
  })
})
