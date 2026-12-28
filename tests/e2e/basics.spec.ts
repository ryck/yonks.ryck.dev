import { addSuggestions, expect, openMenu, test } from "./fixtures"

test("a first visit gets the intro and the suggestions", async ({ page }) => {
  await page.goto("/")
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Count the moments that count."
  )
  await expect(page.getByText("Nothing counted yet")).toBeVisible()
  // The live, grouped suggestions replace the prerendered placeholders.
  await expect(page.getByRole("heading", { name: "Upcoming" })).toBeVisible()
})

test("a suggestion becomes an event, and takes you home", async ({ page }) => {
  await addSuggestions(page, "Moon landing")
  const card = page.getByRole("main").getByRole("listitem").first()
  await expect(card).toContainText("Moon landing")
  await expect(card).toContainText(/since/i)
  // The intro is for a first visit only.
  await expect(page.getByText("Count the moments that count.")).toHaveCount(0)
})

test("events stay after a reload", async ({ page }) => {
  await addSuggestions(page, "Christmas")
  await page.reload()
  await expect(page.getByRole("main").getByRole("listitem")).toHaveCount(1)
  // No flash of the first-visit content for someone with events.
  await expect(page.getByText("Nothing counted yet")).toHaveCount(0)
})

test("a saved count opens in every other unit", async ({ page }) => {
  await addSuggestions(page, "Moon landing")
  await page.getByRole("button", { name: /in other units/ }).click()
  const popover = page.getByRole("dialog")
  await expect(popover).toContainText("Since Moon landing")
  await expect(popover).toContainText("minutes")
  await expect(popover).toContainText("weeks")

  // The next round numbers, each with its date.
  await expect(popover).toContainText("Milestones")
  await expect(popover).toContainText(/\d+ years/)
})

test("an event can be edited and deleted", async ({ page }) => {
  await addSuggestions(page, "Christmas")
  await openMenu(page, "Christmas")
  await page.getByRole("menuitem", { name: "Edit" }).click()
  const dialog = page.getByRole("dialog")
  await dialog.getByRole("textbox", { name: "Title" }).fill("Xmas")
  await dialog.getByRole("button", { name: "Save" }).click()
  await expect(
    page.getByRole("main").getByRole("listitem").first()
  ).toContainText("Xmas")

  await openMenu(page, "Xmas")
  await page.getByRole("menuitem", { name: "Delete" }).click()
  await expect(
    page.getByRole("listitem").getByRole("heading", { name: "Xmas" })
  ).toHaveCount(0)

  // Undo brings it back, and it stays back.
  await page.getByRole("button", { name: "Undo" }).click()
  await expect(
    page.getByRole("listitem").getByRole("heading", { name: "Xmas" })
  ).toHaveCount(1)
  await page.reload()
  await expect(
    page.getByRole("listitem").getByRole("heading", { name: "Xmas" })
  ).toHaveCount(1)
})

test("nothing links to the colophon or the changelog", async ({ page }) => {
  for (const path of ["/", "/suggestions"]) {
    // One page, visited in turn.
    // oxlint-disable-next-line no-await-in-loop
    await page.goto(path)
    // oxlint-disable-next-line no-await-in-loop
    await expect(
      page.locator('a[href*="colophon"], a[href*="changelog"]')
    ).toHaveCount(0)
  }
  const sitemap = await page.request.get("/sitemap.xml")
  const urls = await sitemap.text()
  expect(urls).not.toContain("colophon")
  expect(urls).not.toContain("changelog")
})

test("counts move on as the minute turns", async ({ page }) => {
  // 20 seconds before a minute turns (whole-minute zones agree on seconds).
  await page.clock.install({ time: new Date("2027-03-01T10:15:40Z") })
  await page.goto("/")
  // 120 minutes and 10 seconds away, as wall-clock time in the browser.
  await page.evaluate(() => {
    const at = new Date(Date.now() + (120 * 60 + 10) * 1000)
    // Swedish dates read 2027-03-01 12:16:00, in the browser's zone.
    const date = at.toLocaleString("sv-SE").replace(" ", "T")
    localStorage.setItem(
      "yonks:events",
      JSON.stringify([
        {
          id: "launch",
          emoji: "🚀",
          title: "Launch",
          date,
          unit: "minutes",
          color: "amber",
          createdAt: "2026-01-01T00:00:00.000Z",
        },
      ])
    )
  })
  await page.reload()
  const count = page.getByRole("button", { name: /in other units/ })
  await expect(count).toHaveAccessibleName(/^120 minutes/)
  // Just past the turn: 119 minutes 50 seconds to go. A clock timed from
  // the page load wouldn't have ticked yet.
  await page.clock.runFor("00:21")
  await expect(count).toHaveAccessibleName(/^119 minutes/)
})
