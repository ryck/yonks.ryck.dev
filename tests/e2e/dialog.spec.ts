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
