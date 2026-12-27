import type { Page } from "@playwright/test"

import { expect, openMenu, test } from "./fixtures"

/** Stores events directly, as if added before, then loads home. */
async function seed(page: Page, events: Record<string, unknown>[]) {
  await page.goto("/")
  await page.evaluate((list) => {
    localStorage.setItem(
      "yonks:events",
      JSON.stringify(
        list.map((e, i) => ({
          id: `e${i}`,
          createdAt: new Date().toISOString(),
          unit: "days",
          color: "coral",
          ...e,
        }))
      )
    )
  }, events)
  await page.reload()
}

/** A local midnight `years` ago, `days` from today. */
function ago(years: number, days = 0): string {
  const now = new Date()
  return new Date(
    now.getFullYear() - years,
    now.getMonth(),
    now.getDate() + days
  ).toISOString()
}

test("a yearly event counts to its next time round", async ({ page }) => {
  await seed(page, [
    {
      emoji: "🎂",
      title: "Mum’s birthday",
      date: ago(70, 10),
      repeat: "yearly",
    },
  ])
  const card = page.locator("main li").first()
  await expect(card).toContainText("Mum’s birthday · 70th")
  await expect(card).toContainText(/until/i)
  await expect(card).toContainText(/\b(9|10) days/) // whole days, so 9 after midnight

  await page.getByRole("button", { name: /in other units/ }).click()
  await expect(page.locator("[data-slot=popover-content]")).toContainText(
    "Since the first: 69 years"
  )
  await page.keyboard.press("Escape")

  await openMenu(page, "Mum’s birthday")
  await expect(
    page.getByRole("menuitem", { name: /Every year from/ })
  ).toBeVisible()
  await expect(
    page.getByRole("menuitem", { name: "Add to calendar" })
  ).toBeVisible()
})

test("on its day, it's today", async ({ page }) => {
  await seed(page, [
    { emoji: "💍", title: "Anniversary", date: ago(5), repeat: "yearly" },
    { emoji: "🚀", title: "Launch", date: ago(-1) },
  ])
  const first = page.locator("main li").first()
  await expect(first).toContainText("Anniversary · 5th")
  await expect(first).toContainText("Today")
  await expect(first).toContainText(/today/i)
})

test("the dialog's switch makes an event yearly", async ({ page }) => {
  await seed(page, [{ emoji: "🎉", title: "Party", date: ago(3, 7) }])
  await expect(page.locator("main li").first()).toContainText(/since/i)
  await openMenu(page, "Party")
  await page.getByRole("menuitem", { name: "Edit" }).click()
  const dialog = page.getByRole("dialog", { name: "Edit event" })
  await dialog.getByRole("switch", { name: "Repeats every year" }).click()
  // The preview follows at once.
  await expect(dialog).toContainText(/until/i)
  await dialog.getByRole("button", { name: "Save" }).click()
  const card = page.locator("main li").first()
  await expect(card).toContainText("Party · 3rd")
  await expect(card).toContainText(/\b(6|7) days/)
})
