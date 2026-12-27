/**
 * Renders the share images into `public/`:
 * - og.gif, and og.mp4 with the same frames for apps that only animate
 *   `og:video` (Telegram): the text alone, then three event cards rising into place
 *   one after another, as the site's lists bring cards in, held, then
 *   reversed back to the text: a seamless loop.
 * - apple-touch-icon.png, icon-192.png and icon-512.png: the mark on
 *   the dark page colour, padded for maskable icons.
 *
 * Run after changing the template or the mark:
 *   pnpm build && pnpm images
 *
 * Adapted from trmnl-x.ryck.dev's scripts/images.mjs: the template's
 * @font-face rules point at the woff2 files the build ships, so the card uses
 * the real brand typefaces. Needs Playwright's Chromium and ffmpeg on PATH.
 */
// Frames and icons render one at a time, on purpose: each screenshot needs the
// page in the state the step before it set.
/* oxlint-disable no-await-in-loop */
import { execFileSync } from "node:child_process"
import {
  existsSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  unlinkSync,
  writeFileSync,
} from "node:fs"
import { tmpdir } from "node:os"
import { dirname, join, resolve } from "node:path"
import { fileURLToPath } from "node:url"
import { chromium } from "playwright"

const HERE = dirname(fileURLToPath(import.meta.url))
const ASSETS = resolve(HERE, "../dist/client/assets")
const PUBLIC = resolve(HERE, "../public")
const TEMPLATE = resolve(HERE, "og-image.html")
const RESOLVED = resolve(HERE, "og-image.resolved.html")

const LEAD = 0.8 // seconds of the text alone
const ENTER = 1 // seconds the entrance takes to settle
const FPS = 30 // frames per second through the entrance
const HOLD = 2.6 // seconds the finished card stays up
const DONE = 10 // a time long after every card has settled

/** The mark for the icons: paper strokes and the amber dot. */
const MARK = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <g fill="none" stroke="#fafafa" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
    <rect x="6" y="10" width="52" height="44" rx="10"/>
    <path d="M22 26 L16 32 L22 38"/><path d="M42 26 L48 32 L42 38"/>
  </g>
  <circle cx="32" cy="32" r="5.5" fill="#d08700"/>
</svg>`

/** [file, size, mark as a share of the size]. Maskable icons keep to the 80% safe zone. */
const ICONS = [
  ["apple-touch-icon.png", 180, 0.62],
  ["icon-192.png", 192, 0.5],
  ["icon-512.png", 512, 0.5],
]

function findFont(prefix) {
  if (!existsSync(ASSETS)) {
    throw new Error(`No build output at ${ASSETS}. Run \`pnpm build\` first.`)
  }
  // Filenames carry a content hash, so match on the stable prefix.
  const match = readdirSync(ASSETS).find(
    (f) => f.startsWith(prefix) && f.endsWith(".woff2")
  )
  if (!match) {
    throw new Error(`Could not find "${prefix}*.woff2" in ${ASSETS}`)
  }
  return `file://${ASSETS}/${match}`
}

const html = readFileSync(TEMPLATE, "utf8")
  .replace("FONT_INTER", findFont("inter-latin-wght-normal"))
  .replace("FONT_MONO", findFont("jetbrains-mono-latin-wght-normal"))

/**
 * Frames as [time, seconds shown], a perfect loop: the text alone, the cards
 * coming in, the finished card held, then the entrance played backwards to
 * the text alone again, where the loop starts over. og.png is the finished
 * card, rendered on its own.
 */
const entrance = []
for (let step = 1; step < ENTER * FPS; step++) {
  entrance.push([step / FPS, 1 / FPS])
}
const frames = [[0, LEAD], ...entrance, [DONE, HOLD], ...entrance.toReversed()]

const browser = await chromium.launch()
const dir = mkdtempSync(join(tmpdir(), "og-gif-"))
try {
  for (const [file, size, share] of ICONS) {
    const page = await browser.newPage({
      viewport: { width: size, height: size },
    })
    const mark = Math.round(size * share)
    await page.setContent(
      `<body style="margin:0;width:${size}px;height:${size}px;background:#0a0a0a;display:grid;place-items:center">
        <img style="width:${mark}px;height:${mark}px" src="data:image/svg+xml;base64,${Buffer.from(MARK).toString("base64")}">
      </body>`
    )
    await page.screenshot({ path: resolve(PUBLIC, file) })
    await page.close()
  }

  writeFileSync(RESOLVED, html)
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
  await page.goto(`file://${RESOLVED}`, { waitUntil: "networkidle" })
  await page.evaluate(() => document.fonts.ready)

  const list = []
  for (const [index, [time, seconds]] of frames.entries()) {
    await page.evaluate((t) => window.setTime(t), time)
    const file = join(dir, `${index}.png`)
    await page.screenshot({ path: file })
    list.push(`file '${file}'`, `duration ${seconds}`)
  }
  // The concat demuxer ignores the last duration unless the file repeats
  list.push(list.at(-2))
  writeFileSync(join(dir, "frames.txt"), list.join("\n"))

  const input = [
    "-v",
    "error",
    "-y",
    "-f",
    "concat",
    "-safe",
    "0",
    "-i",
    join(dir, "frames.txt"),
  ]
  execFileSync("ffmpeg", [
    ...input,
    "-vf",
    "split[a][b];[a]palettegen=stats_mode=full[p];[b][p]paletteuse=dither=bayer:bayer_scale=5",
    "-loop",
    "0",
    resolve(PUBLIC, "og.gif"),
  ])
  execFileSync("ffmpeg", [
    ...input,
    "-fps_mode",
    "cfr",
    "-r",
    "30",
    "-c:v",
    "libx264",
    "-pix_fmt",
    "yuv420p",
    "-movflags",
    "+faststart",
    "-an",
    resolve(PUBLIC, "og.mp4"),
  ])
  // A still for anything that wants a PNG: the finished card, the held frame.
  execFileSync("cp", [
    join(dir, `${frames.findIndex(([time]) => time === DONE)}.png`),
    resolve(PUBLIC, "og.png"),
  ])
} finally {
  await browser.close()
  rmSync(dir, { recursive: true })
  if (existsSync(RESOLVED)) unlinkSync(RESOLVED)
}
