/**
 * The colophon's screenshots, in light and dark, as WebP in public/colophon/.
 * Run against the built site: `pnpm build && pnpm preview --port 4799`, then
 * `pnpm colophon:shots`. Needs Playwright's Chromium.
 */
/* oxlint-disable no-await-in-loop -- one screenshot at a time, in order */
import { mkdirSync, writeFileSync } from "node:fs"
import { resolve } from "node:path"

import { chromium } from "playwright"

const SITE = process.env.SITE ?? "http://127.0.0.1:4799"
const OUT = resolve(import.meta.dirname, "../public/colophon")
mkdirSync(OUT, { recursive: true })

/** A year on from today, as wall-clock time, so the countdowns stay counting down. */
const nextYear = new Date().getFullYear() + 1
const events = [
  ["🎂", "Mum’s birthday", "1956-01-06T00:00:00", "violet", "days", "yearly"],
  ["🌕", "Moon landing", "1969-07-20T21:17:00", "teal", "combined"],
  ["🚀", "Launch", `${nextYear}-03-01T09:30:00`, "amber", "combined"],
  ["✈️", "Japan trip", `${nextYear}-04-02T07:10:00`, "sky", "days"],
  ["🏠", "Moved in", "2019-09-14T00:00:00", "lime", "weeks"],
  ["🐶", "Biscuit came home", "2022-02-27T00:00:00", "#d9467a", "combined"],
].map(([emoji, title, date, color, unit, repeat], i) => {
  const event = { id: `shot-${i}`, emoji, title, date, color, unit }
  if (repeat) event.repeat = repeat
  event.createdAt = "2026-01-01T00:00:00.000Z"
  return event
})

const browser = await chromium.launch()
// Turns a PNG into WebP in the browser, which needs nothing installed.
const encoder = await browser.newPage()

async function save(name, png) {
  const base64 = await encoder.evaluate(async (data) => {
    const image = new Image()
    image.src = `data:image/png;base64,${data}`
    await image.decode()
    const canvas = document.createElement("canvas")
    canvas.width = image.width
    canvas.height = image.height
    canvas.getContext("2d").drawImage(image, 0, 0)
    return canvas.toDataURL("image/webp", 0.86).split(",")[1]
  }, png.toString("base64"))
  writeFileSync(resolve(OUT, `${name}.webp`), Buffer.from(base64, "base64"))
  console.log(`colophon/${name}.webp`)
}

/** A page in a theme, with `seed` events in storage (or none). */
async function open(theme, { seed = false, phone = false } = {}) {
  const context = await browser.newContext({
    // British formats, as the e2e tests pin: 24 hours, day before month.
    locale: "en-GB",
    viewport: phone
      ? { width: 390, height: 844 }
      : { width: 1120, height: 760 },
    deviceScaleFactor: 2,
    colorScheme: theme,
    reducedMotion: "reduce",
    ...(phone && { isMobile: true, hasTouch: true }),
  })
  await context.addInitScript(
    ([scheme, seeded]) => {
      localStorage.setItem("theme", scheme)
      if (seeded) localStorage.setItem("yonks:events", JSON.stringify(seeded))
    },
    [theme, seed ? events : null]
  )
  const page = await context.newPage()
  await page.goto(SITE)
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(600)
  return page
}

/** The box around some elements, with room round them. */
async function around(page, locators, pad = 24) {
  const boxes = await Promise.all(locators.map((l) => l.boundingBox()))
  const x = Math.max(0, Math.min(...boxes.map((b) => b.x)) - pad)
  const y = Math.max(0, Math.min(...boxes.map((b) => b.y)) - pad)
  const right = Math.max(...boxes.map((b) => b.x + b.width)) + pad
  const bottom = Math.max(...boxes.map((b) => b.y + b.height)) + pad
  return { x, y, width: right - x, height: bottom - y }
}

for (const theme of ["light", "dark"]) {
  // A first visit: the intro, and the suggestions.
  let page = await open(theme)
  await save(`first-visit-${theme}`, await page.screenshot())
  await page.context().close()

  // Some events.
  page = await open(theme, { seed: true })
  await save(`events-${theme}`, await page.screenshot())

  // A count, in every other unit, with its milestones.
  const moon = page
    .getByRole("listitem")
    .filter({ hasText: "Moon landing" })
    .getByRole("button", { name: /in other units/ })
  await moon.click()
  const popover = page.getByRole("dialog")
  await popover.waitFor()
  await page.waitForTimeout(300)
  await save(
    `units-${theme}`,
    await page.screenshot({ clip: await around(page, [moon, popover]) })
  )
  await page.keyboard.press("Escape")

  // The command palette.
  await page.keyboard.press("ControlOrMeta+k")
  const palette = page.getByRole("dialog")
  await palette.waitFor()
  await page.keyboard.press("ArrowDown")
  await page.waitForTimeout(300)
  await save(`palette-${theme}`, await palette.screenshot())
  await page.keyboard.press("Escape")

  // The dialog, part filled in.
  await page.getByRole("button", { name: /^New/ }).first().click()
  const dialog = page.getByRole("dialog")
  await dialog.getByLabel("Title").fill("Launch party")
  await page.waitForTimeout(400)
  await save(`dialog-${theme}`, await dialog.screenshot())
  await page.context().close()

  // On a phone.
  page = await open(theme, { seed: true, phone: true })
  await save(`phone-${theme}`, await page.screenshot())
  await page.context().close()
}

await browser.close()
