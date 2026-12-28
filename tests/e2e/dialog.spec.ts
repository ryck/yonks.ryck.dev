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
  await dialog.getByRole("button", { name: "Add", exact: true }).click()
  await expect(dialog).toHaveCount(0)

  const card = page.getByRole("main").getByRole("listitem").first()
  await expect(card).toContainText("Launch day")
  await expect(card).toContainText("weeks")
  await expect(card).toContainText(/until/i)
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

// The picker's data is the site's own copy (vite/emojibase-data.ts): nothing
// goes to jsDelivr, or anywhere else.
test("the emoji picker loads its data from the site", async ({
  page,
  baseURL,
}) => {
  const site = new URL(baseURL!).origin
  const elsewhere: string[] = []
  page.on("request", (request) => {
    const url = new URL(request.url())
    if (url.origin !== site) elsewhere.push(url.href)
  })
  await page.goto("/")
  await page.getByRole("button", { name: "New", exact: true }).click()
  const dialog = page.getByRole("dialog", { name: "New event" })
  await dialog.getByRole("button", { name: /emoji: Party popper/ }).click()
  await page.getByRole("combobox", { name: "Search emoji" }).fill("rocket")
  await page
    .getByRole("option", { name: /rocket/i })
    .first()
    .click()
  await expect(
    dialog.getByRole("button", { name: /emoji: Rocket/ })
  ).toContainText("🚀")
  expect(elsewhere).toEqual([])
})

// Nothing is required: the date starts on today, and no title saves as
// "Untitled".
test("an event with nothing filled in is Untitled, today", async ({ page }) => {
  await page.goto("/")
  await expect(page.getByRole("heading", { name: "Upcoming" })).toBeVisible()
  await page.getByRole("button", { name: "New", exact: true }).click()
  const dialog = page.getByRole("dialog", { name: "New event" })
  const today = await page.evaluate(() =>
    new Intl.DateTimeFormat("en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(new Date())
  )
  await expect(dialog.getByRole("button", { name: "Date" })).toContainText(
    today
  )
  await dialog.getByRole("button", { name: "Add", exact: true }).click()
  await expect(dialog).toHaveCount(0)
  await expect(
    page.getByRole("main").getByRole("listitem").getByRole("heading", {
      name: "Untitled",
    })
  ).toBeVisible()
})
