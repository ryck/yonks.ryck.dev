import { readFileSync, writeFileSync } from "node:fs"

import { addSuggestions, expect, openMenu, test } from "./fixtures"

test("export, then import into an empty browser", async ({ page }, info) => {
  await addSuggestions(page, "Christmas", "Moon landing")
  await page.getByRole("button", { name: "More ways to add" }).click()
  const download = page.waitForEvent("download")
  await page.getByRole("menuitem", { name: "Export events" }).click()
  const file = info.outputPath("backup.json")
  await (await download).saveAs(file)
  expect(JSON.parse(readFileSync(file, "utf8")).events).toHaveLength(2)

  await page.evaluate(() => localStorage.clear())
  await page.reload()
  await expect(page.getByText("Nothing counted yet")).toBeVisible()
  await page.getByRole("button", { name: "More ways to add" }).click()
  const chooser = page.waitForEvent("filechooser")
  await page.getByRole("menuitem", { name: "Import events" }).click()
  await (await chooser).setFiles(file)
  await expect(page.getByText("Imported 2 events.")).toBeVisible()
  await expect(page.getByRole("main").getByRole("listitem")).toHaveCount(2)
})

test("a file that isn't a backup is refused", async ({ page }, info) => {
  const file = info.outputPath("junk.json")
  writeFileSync(file, '{"hello":"world"}')
  await page.goto("/")
  await page.getByRole("button", { name: "More ways to add" }).click()
  const chooser = page.waitForEvent("filechooser")
  await page.getByRole("menuitem", { name: "Import events" }).click()
  await (await chooser).setFiles(file)
  await expect(page.getByText("That file isn’t a yonks backup.")).toBeVisible()
})

test("an upcoming event goes to the calendar", async ({ page }) => {
  await addSuggestions(page, "Christmas")
  await openMenu(page, "Christmas")
  const download = page.waitForEvent("download")
  await page.getByRole("menuitem", { name: "Add to calendar" }).click()
  const ics = readFileSync(await (await download).path(), "utf8")
  expect(ics).toContain("BEGIN:VEVENT")
  expect(ics).toContain("SUMMARY:🎄 Christmas")
})

test("a share link offers its event", async ({ browser, page }) => {
  await page.context().grantPermissions(["clipboard-read", "clipboard-write"])
  await addSuggestions(page, "Moon landing")
  await openMenu(page, "Moon landing")
  await page.getByRole("menuitem", { name: "Copy share link" }).click()
  await expect(page.getByText("Share link copied.")).toBeVisible()
  const link = await page.evaluate(() => navigator.clipboard.readText())

  const other = await browser.newPage()
  await other.goto(`/${new URL(link).hash}`)
  const dialog = other.getByRole("dialog")
  await expect(
    dialog.getByRole("heading", { name: "Add shared event" })
  ).toBeVisible()
  await expect(dialog.getByRole("textbox", { name: "Title" })).toHaveValue(
    "Moon landing"
  )
  await dialog.getByRole("button", { name: "Add", exact: true }).click()
  await expect(other.getByRole("main").getByRole("listitem")).toHaveCount(1)
  expect(new URL(other.url()).hash).toBe("")
  await other.close()
})

test("works offline after one visit", async ({ page, context }) => {
  await addSuggestions(page, "Christmas")
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
  })
  await page.reload()
  await expect
    .poll(() => page.evaluate(() => !!navigator.serviceWorker.controller))
    .toBe(true)
  await context.setOffline(true)
  await page.goto("/suggestions")
  await expect(
    page.getByRole("heading", { name: "Suggestions." })
  ).toBeVisible()
  await page.goto("/")
  await expect(page.getByRole("main").getByRole("listitem")).toHaveCount(1)
  // The emoji picker too, though it never opened online: its data is in the
  // service worker's precache.
  await page.getByRole("button", { name: "New", exact: true }).click()
  await page.getByRole("button", { name: /emoji: Party popper/ }).click()
  await page.getByRole("combobox", { name: "Search emoji" }).fill("rocket")
  await expect(
    page.getByRole("option", { name: /rocket/i }).first()
  ).toBeVisible()
})

test("a shared birthday stays on its day in another timezone", async ({
  browser,
}) => {
  const sender = await browser.newContext({ timezoneId: "Pacific/Auckland" })
  await sender.grantPermissions(["clipboard-read", "clipboard-write"])
  const page = await sender.newPage()
  await page.goto("/")
  await page.evaluate(() => {
    localStorage.setItem(
      "yonks:events",
      JSON.stringify([
        {
          id: "b",
          emoji: "🎂",
          title: "Mum’s birthday",
          date: "2030-05-04T00:00:00",
          unit: "days",
          color: "coral",
          createdAt: new Date().toISOString(),
        },
      ])
    )
  })
  await page.reload()
  await openMenu(page, "Mum’s birthday")
  await expect(
    page.getByRole("menuitem", { name: /Sat, 4 May 2030$/ })
  ).toBeVisible()
  await page.keyboard.press("Escape")
  await openMenu(page, "Mum’s birthday")
  await page.getByRole("menuitem", { name: "Copy share link" }).click()
  const link = await page.evaluate(() => navigator.clipboard.readText())

  const recipient = await browser.newContext({
    timezoneId: "America/Los_Angeles",
  })
  const other = await recipient.newPage()
  await other.goto(`/${new URL(link).hash}`)
  await other.getByRole("button", { name: "Add", exact: true }).click()
  await openMenu(other, "Mum’s birthday")
  await expect(
    other.getByRole("menuitem", { name: /Sat, 4 May 2030$/ })
  ).toBeVisible()
  await sender.close()
  await recipient.close()
})
