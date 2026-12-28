import { expect, test } from "./fixtures"

test("a new event, through the dialog", async ({ page }) => {
  await page.goto("/")
  await page.getByRole("button", { name: "New", exact: true }).click()
  const dialog = page.getByRole("dialog", { name: "New event" })
  await expect(dialog.getByRole("heading", { name: "New event" })).toBeVisible()

  await dialog.getByRole("textbox", { name: "Title" }).fill("Launch day")

  // Date: the calendar's month and year dropdowns, then a day.
  await dialog.getByRole("button", { name: "Date" }).click()
  await page.getByRole("combobox", { name: /year/i }).selectOption("2030")
  await page
    .getByRole("combobox", { name: /month/i })
    .selectOption({ label: "Mar" })
  await page.getByRole("button", { name: /March 15/ }).click()

  // Unit: the searchable list.
  await dialog
    .getByRole("button", { name: /Unit|Days/ })
    .first()
    .click()
  await page.getByPlaceholder("Search units…").fill("week")
  await page.keyboard.press("Enter")

  // The preview counts as you go.
  await expect(dialog).toContainText("weeks")
  await dialog.getByRole("button", { name: "Add event" }).click()
  await expect(dialog).toHaveCount(0)

  const card = page.getByRole("main").getByRole("listitem").first()
  await expect(card).toContainText("Launch day")
  await expect(card).toContainText("weeks")
  await expect(card).toContainText(/until/i)
})

test("a title is required", async ({ page }) => {
  await page.goto("/")
  await page.getByRole("button", { name: "New", exact: true }).click()
  const dialog = page.getByRole("dialog", { name: "New event" })
  await dialog.getByRole("button", { name: "Add event" }).click()
  await expect(dialog).toBeVisible()
})

// The page re-renders as each minute turns. Those ticks re-rendered the form,
// which remounted the calendar's month and year dropdowns and shut them as
// they opened.
test("the calendar's dropdowns stay open while the page ticks", async ({
  page,
}) => {
  await page.clock.install()
  await page.goto("/")
  await page.evaluate(() =>
    localStorage.setItem(
      "yonks:events",
      JSON.stringify([
        {
          id: "moon",
          emoji: "🌕",
          title: "Moon landing",
          date: "1969-07-20T21:17:00",
          unit: "minutes",
          color: "teal",
          createdAt: "2026-01-01T00:00:00.000Z",
        },
      ])
    )
  )
  await page.reload()
  await expect(
    page.getByRole("listitem").getByRole("heading", { name: "Moon landing" })
  ).toBeVisible()

  await page.getByRole("button", { name: "New", exact: true }).click()
  await page.getByRole("dialog").getByRole("button", { name: "Date" }).click()
  const month = page.getByRole("combobox", { name: /month/i })
  await month.focus()
  await expect(month).toBeFocused()
  // Three minutes' ticks: a remounted dropdown loses focus.
  await page.clock.runFor("03:00")
  await expect(month).toBeFocused()
})
