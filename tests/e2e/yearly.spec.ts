import type { Page } from "@playwright/test"

import { expect, openMenu, test } from "./fixtures"

type Seed = Record<string, unknown> & {
  /** Local midnight this many years ago, and days from today, in the browser. */
  ago: [years: number, days?: number]
}

/**
 * Stores events directly, as if added before, then loads home. Dates are
 * worked out in the page, in the browser's timezone, as the app's are.
 */
async function seed(page: Page, events: Seed[]) {
  await page.goto("/")
  await page.evaluate((list) => {
    const now = new Date()
    localStorage.setItem(
      "yonks:events",
      JSON.stringify(
        list.map(({ ago: [years, days = 0], ...e }, i) => {
          const d = new Date(
            now.getFullYear() - years,
            now.getMonth(),
            now.getDate() + days
          )
          return {
            id: `e${i}`,
            createdAt: now.toISOString(),
            unit: "days",
            color: "coral",
            date: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}T00:00:00`,
            ...e,
          }
        })
      )
    )
  }, events)
  await page.reload()
}

test("a yearly event counts to its next time round", async ({ page }) => {
  await seed(page, [
    {
      emoji: "🎂",
      title: "Mum’s birthday",
      ago: [70, 10],
      repeat: "yearly",
    },
  ])
  const card = page.getByRole("main").getByRole("listitem").first()
  await expect(card).toContainText("Mum’s birthday · 70th")
  await expect(card).toContainText(/until/i)
  await expect(card).toContainText(/\b(9|10) days/) // whole days, so 9 after midnight

  await page.getByRole("button", { name: /in other units/ }).click()
  await expect(page.getByRole("dialog")).toContainText(
    /69 years.*since the first/
  )
  await page.keyboard.press("Escape")

  await openMenu(page, "Mum’s birthday")
  await expect(page.getByRole("menuitem", { name: /^Yearly · / })).toBeVisible()
  await expect(
    page.getByRole("menuitem", { name: "Add to calendar" })
  ).toBeVisible()
})

test("on its day, it's today", async ({ page }) => {
  await seed(page, [
    { emoji: "💍", title: "Anniversary", ago: [5], repeat: "yearly" },
    { emoji: "🚀", title: "Launch", ago: [-1] },
  ])
  const first = page.getByRole("main").getByRole("listitem").first()
  await expect(first).toContainText("Anniversary · 5th")
  await expect(first).toContainText("Today")
  await expect(first).toContainText(/today/i)
})

test("the dialog's switch makes an event yearly", async ({ page }) => {
  await seed(page, [{ emoji: "🎉", title: "Party", ago: [3, 7] }])
  await expect(
    page.getByRole("main").getByRole("listitem").first()
  ).toContainText(/since/i)
  await openMenu(page, "Party")
  await page.getByRole("menuitem", { name: "Edit" }).click()
  const dialog = page.getByRole("dialog", { name: "Edit event" })
  await dialog.getByRole("switch", { name: "Repeats every year" }).click()
  // The preview follows at once.
  await expect(dialog).toContainText(/until/i)
  await dialog.getByRole("button", { name: "Save" }).click()
  const card = page.getByRole("main").getByRole("listitem").first()
  await expect(card).toContainText("Party · 3rd")
  await expect(card).toContainText(/\b(6|7) days/)
})
