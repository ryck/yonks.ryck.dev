// One step at a time, on purpose: each add goes home.
/* oxlint-disable no-await-in-loop */
import { test as base, expect, type Page } from "@playwright/test"

/** Analytics only exists once deployed on Vercel; elsewhere it 404s. */
const EXPECTED =
  /_vercel\/insights|Vercel Web Analytics|status of 404|ERR_INTERNET_DISCONNECTED/

/**
 * Every test fails on an uncaught error or a console error in the page,
 * hydration mismatches included.
 */
export const test = base.extend<{ errors: string[] }>({
  errors: [
    async ({ page }, use) => {
      const errors: string[] = []
      page.on("pageerror", (error) => errors.push(String(error)))
      page.on("console", (message) => {
        if (message.type() === "error" && !EXPECTED.test(message.text())) {
          errors.push(message.text())
        }
      })
      await use(errors)
      expect(errors, "errors in the page").toEqual([])
    },
    { auto: true },
  ],
})

export { expect }

/** Adds suggestions by title from /suggestions, which goes home after each. */
export async function addSuggestions(page: Page, ...titles: string[]) {
  for (const title of titles) {
    await page.goto("/suggestions")
    await page.getByRole("button", { name: new RegExp(title) }).click()
    await expect(page).toHaveURL("/")
    await expect(
      page.getByRole("listitem").getByRole("heading", { name: title })
    ).toBeVisible()
  }
}

/** Opens an event card's menu. */
export async function openMenu(page: Page, title: string) {
  await page.getByRole("button", { name: `Options for ${title}` }).click()
}
