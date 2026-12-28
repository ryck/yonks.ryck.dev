import { AxeBuilder } from "@axe-core/playwright"
import type { Page } from "@playwright/test"

import { addSuggestions, expect, test } from "./fixtures"

async function serious(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze()
  return violations
    .filter((v) => v.impact === "serious" || v.impact === "critical")
    .map(
      (v) => `${v.id}: ${v.nodes.map((n) => n.html.slice(0, 160)).join(" | ")}`
    )
}

test("the first visit has no serious accessibility issues", async ({
  page,
}) => {
  await page.goto("/")
  await expect(page.getByRole("heading", { name: "Upcoming" })).toBeVisible()
  expect(await serious(page)).toEqual([])
})

test("the events and suggestions pages have none", async ({ page }) => {
  await addSuggestions(page, "Christmas", "Moon landing")
  expect(await serious(page)).toEqual([])
  await page.goto("/suggestions")
  await expect(page.getByRole("heading", { name: "Upcoming" })).toBeVisible()
  expect(await serious(page)).toEqual([])
})

for (const colorScheme of ["light", "dark"] as const) {
  test(`the colophon has none, in ${colorScheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme })
    await page.goto("/colophon")
    await expect(
      page.getByRole("heading", { name: "How yonks was made." })
    ).toBeVisible()
    // Once the code is highlighted: its colours are what's being checked.
    await page.waitForLoadState("networkidle")
    expect(await serious(page)).toEqual([])
  })
}

test("the changelog has none", async ({ page }) => {
  await page.goto("/changelog")
  await expect(
    page.getByRole("heading", { name: "What changed, and when" })
  ).toBeVisible()
  expect(await serious(page)).toEqual([])
})

test("the dialog has none", async ({ page }) => {
  await page.goto("/")
  await page.getByRole("button", { name: "New", exact: true }).click()
  await expect(page.getByRole("dialog")).toBeVisible()
  expect(await serious(page)).toEqual([])
})

test.describe("in dark mode", () => {
  test.use({ colorScheme: "dark" })

  test("the pages and the dialog have none either", async ({ page }) => {
    await addSuggestions(page, "Christmas", "Moon landing")
    await expect
      .poll(() =>
        page.evaluate(() => document.documentElement.classList.contains("dark"))
      )
      .toBe(true)
    expect(await serious(page)).toEqual([])
    await page.getByRole("button", { name: "New", exact: true }).click()
    await expect(page.getByRole("dialog")).toBeVisible()
    expect(await serious(page)).toEqual([])
    await page.keyboard.press("Escape")
    await page.goto("/suggestions")
    await expect(page.getByRole("heading", { name: "Upcoming" })).toBeVisible()
    expect(await serious(page)).toEqual([])
  })
})
