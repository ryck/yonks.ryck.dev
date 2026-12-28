/**
 * The colophon's code examples: trimmed from the source, with the file each
 * comes from. Kept here so the page reads as prose.
 */
export type Example = { file: string; lang: string; code: string }

export const prerender: Example = {
  file: "vite.config.ts",
  lang: "ts",
  code: `tanstackStart({
  // Every page is HTML at build time: no server, nothing per request.
  prerender: { enabled: true, crawlLinks: true },
  // Listed, as no prerendered page links to it: the home page's link
  // shows only once there are events, which the build never has.
  pages: [{ path: "/suggestions" }, { path: "/colophon" }],
})`,
}

export const eventsHook: Example = {
  file: "src/hooks/use-events.ts",
  lang: "ts",
  code: `/**
 * The stored events, or \`null\` while prerendering and hydrating: storage only
 * exists in the browser, so the static HTML cannot know what is in it.
 */
export function useEvents(): YonkEvent[] | null {
  return useSyncExternalStore(subscribe, getEvents, () => null)
}`,
}

export const hasEvents: Example = {
  file: "src/lib/store.ts",
  lang: "ts",
  code: `// Runs in <head>, before the page paints: marks <html> when storage holds
// events. The prerendered first-visit content hides under it, so someone
// with events never sees the intro flash up and away.
export const hasEventsScript = \`(function(){try{
  var e = JSON.parse(localStorage.getItem("yonks:events") || "[]")
  if (Array.isArray(e) && e.length)
    document.documentElement.setAttribute("data-has-events", "")
}catch(e){}})()\``,
}

export const hasEventsCss: Example = {
  file: "src/routes/index.tsx",
  lang: "tsx",
  code: `const firstVisit = !sorted || sorted.length === 0
// Until storage has been read, hide under the head script's mark.
const beforeRead = sorted ? undefined : "[[data-has-events]_&]:hidden"

{firstVisit ? (
  <div className={beforeRead}>
    <h1>Count the moments that count.</h1>
    …
  </div>
) : null}`,
}

export const wallClock: Example = {
  file: "src/lib/events.ts",
  lang: "ts",
  code: `/** A date as wall-clock time, with no zone: "2027-05-04T09:30:00". */
export function toLocalIso(date: Date): string {
  return lightFormat(date, "yyyy-MM-dd'T'HH:mm:ss")
}

// new Date("2027-05-04T09:30:00") reads it back in this browser's zone,
// whichever that is today: 9.30 stays 9.30 in Auckland or in London.`,
}

export const wrongIso: Example = {
  file: "the bug",
  lang: "ts",
  code: `// Saved in Auckland, midnight on Christmas Day…
new Date(2027, 11, 25).toISOString()
// → "2027-12-24T11:00:00.000Z"

// …and read back in Los Angeles, it's the afternoon before.
new Date("2027-12-24T11:00:00.000Z").toString()
// → "Fri Dec 24 2027 03:00:00 GMT-0800"`,
}

export const localDate: Example = {
  file: "src/lib/events.ts",
  lang: "ts",
  code: `/**
 * A stored date as wall-clock time. Dates saved before this carried a
 * timezone ("…Z"): they become the time they showed in this browser. A bare
 * day gets midnight, as JavaScript would read it as UTC otherwise.
 */
export function localDate(value: string): string {
  if (/^\\d{4}-\\d{2}-\\d{2}$/.test(value)) return \`\${value}T00:00:00\`
  if (/(?:Z|[+-]\\d{2}:?\\d{2})$/i.test(value)) {
    const date = new Date(value)
    return Number.isNaN(date.getTime()) ? value : toLocalIso(date)
  }
  return value
}`,
}

export const anniversary: Example = {
  file: "src/lib/events.ts",
  lang: "ts",
  code: `export function anniversary(date: Date, year: number): Date {
  // addYears clamps to the month's end; setYear would roll on to 1 March.
  return addYears(date, year - date.getFullYear())
}

anniversary(new Date(2024, 1, 29), 2027) // → 28 Feb 2027
setYear(new Date(2024, 1, 29), 2027)     // → 1 Mar 2027`,
}

export const twoZones: Example = {
  file: "vitest.config.ts",
  lang: "ts",
  code: `// Unit tests run twice, in zones on either side of UTC, so nothing that
// leans on UTC (or on the machine's zone) passes by luck.
projects: ["Pacific/Auckland", "America/Los_Angeles"].map((zone) => ({
  test: {
    name: zone,
    include: ["src/**/*.test.{ts,tsx}"],
    env: { TZ: zone },
  },
})),`,
}

export const milestones: Example = {
  file: "src/lib/milestones.ts",
  lang: "ts",
  code: `// Round numbers worth a moment: 1, 1.5, 2, 2.5 and 5 × 10ⁿ, above a
// floor for each unit, so nobody is told about their 3rd minute.
const FLOOR = {
  years: 0.5,
  months: 50,
  weeks: 100,
  days: 1000,
  hours: 10_000,
  minutes: 1_000_000,
}

milestones(new Date(1969, 6, 20, 21, 17), now)
// → 58 years       Tue, 20 Jul 2027
//   25,000 days    Wed, 30 Dec 2037
//   1,000 months   Wed, 20 Nov 2052`,
}

export const gradient: Example = {
  file: "src/lib/colors.ts",
  lang: "ts",
  code: `/**
 * The stops for a custom colour, built the way the presets are: lightness
 * held between 0.32 and 0.6, so white text stays readable on anything from
 * yellow to near black, and the second stop darker and turned 20° round
 * the hue wheel. CSS relative colours do the maths in the browser.
 */
function customStops(hex: CustomColor) {
  const l = "clamp(0.32, l, 0.6)"
  return {
    from: \`oklch(from \${hex} \${l} c h)\`,
    to: \`oklch(from \${hex} calc(\${l} - 0.08) c calc(h - 20))\`,
  }
}`,
}

export const microformats: Example = {
  file: "src/components/yonks/event-card.tsx",
  lang: "tsx",
  code: `<article className="h-event …">
  <h2><span className="p-name">{title}</span></h2>
  <time className="dt-start sr-only" dateTime={…}>{…}</time>
</article>

// ✗ Tailwind's h-full starts with "h-": parsers read it as a type.
<div className="h-full" />
// ✓ The same height, in a class no parser mistakes.
<div className="h-[100%]" />`,
}

export const containerCount: Example = {
  file: "src/components/yonks/event-card.tsx",
  lang: "tsx",
  code: `// One size for every count in a column: a step smaller on a narrow card,
// by container query rather than viewport, so a phone's single column and
// a tablet's two agree.
const COUNT_CLASS =
  "flex flex-wrap items-baseline text-2xl font-semibold tabular-nums @xs:text-3xl"

// One run of text, so the ordinal follows the title's last word. Three
// lines before it's cut: room for two of title and the ordinal.
<h2 className="line-clamp-3 break-words">
  <span className="p-name">{title}</span>
  {nth && (
    <>
      {" "}
      <span className="whitespace-nowrap">· {nth}</span>
    </>
  )}
</h2>`,
}

export const hotkeys: Example = {
  file: "src/lib/app-hotkeys.ts",
  lang: "ts",
  code: `// Every shortcut in one place: the shortcuts dialog, the command palette
// and the tooltips all read them from here.
export const appHotkeys = defineAppHotkeys({
  "palette.open": {
    hotkey: "Mod+K",
    meta: { name: "Commands", group: "General" },
  },
  "events.new": {
    // A pair of letters, vim style: the action's initials.
    hotkey: ["N", "E"],
    meta: { name: "New event", group: "Events" },
  },
  "events.export": {
    hotkey: ["E", "E"],
    meta: { name: "Export events", group: "Backup" },
  },
})`,
}

export const selection: Example = {
  file: "src/components/yonks/command-palette.tsx",
  lang: "tsx",
  code: `// Dark --muted is the popover's own colour, so cmdk's selected item
// (bg-muted) vanished: the arrow keys worked, you just couldn't see it.
<CommandItem className="dark:data-selected:bg-accent" …>`,
}

export const lazyDialog: Example = {
  file: "src/routes/index.tsx",
  lang: "tsx",
  code: `// The dialog holds the emoji, colour and time pickers: a third of the JS.
const loadDialog = () => import("@/components/yonks/event-dialog")
const EventDialog = lazy(() =>
  loadDialog().then((m) => ({ default: m.EventDialog }))
)

// Fetched while the browser is idle, so it's there before anyone clicks.
useEffect(() => {
  const idle = window.requestIdleCallback ?? ((fn) => setTimeout(fn, 1))
  idle(() => void loadDialog())
}, [])`,
}

export const stamp: Example = {
  file: "vite.config.ts",
  lang: "ts",
  code: `// public/sw.js says const CACHE = "yonks-__BUILD__". This stamps it with
// a hash of the build's file names: new code, new cache, and the worker's
// activate step clears the old one.
function stampServiceWorker(): Plugin {
  return {
    name: "yonks:stamp-service-worker",
    apply: "build",
    writeBundle(options, bundle) {
      if (this.environment.name !== "client" || !options.dir) return
      const file = join(options.dir, "sw.js")
      const build = createHash("sha256")
        .update(Object.keys(bundle).toSorted().join("\\n"))
        .digest("hex")
        .slice(0, 10)
      writeFileSync(file, readFileSync(file, "utf8").replaceAll("__BUILD__", build))
    },
  }
}`,
}

export const story: Example = {
  file: "src/components/yonks/event-card.stories.tsx",
  lang: "tsx",
  code: `/**
 * Bug: on a phone, a long count ran under the card's menu and was cut
 * ("30,209,937 minut"). This fails if it ever comes back.
 */
export const LongCountOnAPhone: Story = {
  decorators: [phone],
  args: { event: { title: "Moon landing", unit: "minutes", … } },
  async play({ canvasElement }) {
    const canvas = within(canvasElement)
    const count = canvas.getByRole("button", { name: /in other units/ })
    const menu = canvas.getByRole("button", { name: "Options for Moon landing" })
    const text = document.createRange()
    text.selectNodeContents(count)
    await expect(text.getBoundingClientRect().right).toBeLessThanOrEqual(
      menu.getBoundingClientRect().left
    )
  },
}`,
}

export const roles: Example = {
  file: "tests/e2e/basics.spec.ts",
  lang: "ts",
  code: `// ✗ Breaks when the markup does: this broke when titles became h2.
page.locator("main li h3", { hasText: "Christmas" })

// ✓ How a screen reader finds it, whatever the markup.
page.getByRole("listitem").getByRole("heading", { name: "Christmas" })`,
}

export const minuteClock: Example = {
  file: "src/hooks/use-now.ts",
  lang: "ts",
  code: `/** How long until the next whole minute, in ms. */
const toNextMinute = (date: Date) =>
  60_000 - (date.getSeconds() * 1000 + date.getMilliseconds())

// Updated as each minute turns: nothing shows seconds, so a count can only
// change then. Timed to the turn, not to the page load, so it never lags.
export function useNow(): Date {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>
    const tick = () => {
      const date = new Date()
      setNow(date)
      clearTimeout(timer)
      timer = setTimeout(tick, toNextMinute(date))
    }
    timer = setTimeout(tick, toNextMinute(new Date()))
    // A background tab's timers are held back: catch up on return.
    const onVisible = () => {
      if (document.visibilityState === "visible") tick()
    }
    document.addEventListener("visibilitychange", onVisible)
    return () => {
      clearTimeout(timer)
      document.removeEventListener("visibilitychange", onVisible)
    }
  }, [])
  return now
}`,
}

export const stableForm: Example = {
  file: "src/components/yonks/event-dialog.tsx",
  lang: "tsx",
  code: `// The page re-renders as each minute turns, with new callbacks each time.
// The form gets callbacks that never change, and is memoised, so those
// ticks stop here: re-rendering it remounted the calendar's dropdowns.
const latest = useRef({ onSave, onOpenChange })
useLayoutEffect(() => {
  latest.current = { onSave, onOpenChange }
})
const save = useCallback((draft: EventDraft) => {
  latest.current.onSave(draft)
  latest.current.onOpenChange(false)
}, [])

const EventForm = memo(function EventForm({ … }) { … })`,
}

export const clockTest: Example = {
  file: "tests/e2e/basics.spec.ts",
  lang: "ts",
  code: `// 20 seconds before a minute turns; the event 120 minutes 10 seconds away.
await page.clock.install({ time: new Date("2027-03-01T10:15:40Z") })
…
await expect(count).toHaveAccessibleName(/^120 minutes/)
// Just past the turn: 119 minutes 50 seconds to go. A clock timed from
// the page load wouldn't have ticked yet.
await page.clock.runFor("00:21")
await expect(count).toHaveAccessibleName(/^119 minutes/)`,
}

export const conventions: Example = {
  file: "src/lib/locale.ts",
  lang: "ts",
  code: `// The browser's regional settings: not navigator.languages, the languages
// it asks sites for. Chrome can ask for en-US while formatting as en-GB.
export function formattingLocale(): string {
  return new Intl.DateTimeFormat().resolvedOptions().locale
}

export function weekStartsOn(tag: string): WeekDay {
  const l = locale(tag) as LocaleWithWeek
  const info = l.getWeekInfo?.() ?? l.weekInfo
  // Intl counts 1 for Monday to 7 for Sunday.
  if (info) return (info.firstDay % 7) as WeekDay
  // Firefox has no week info: a short table of regions, else Monday.
  const region = l.maximize().region ?? ""
  if (SUNDAY.has(region)) return 0
  if (SATURDAY.has(region)) return 6
  return 1
}

export function hourCycle(tag: string): HourCycle {
  const { hourCycle: cycle } = new Intl.DateTimeFormat(locale(tag).baseName, {
    hour: "numeric",
  }).resolvedOptions()
  return cycle === "h11" || cycle === "h12" ? 12 : 24
}

/** The browser's locale when it's English, else British English. */
export function displayLocale(tag: string): string {
  const l = locale(tag)
  return l.language === "en" ? l.baseName : "en-GB"
}`,
}

export const backupFile: Example = {
  file: "yonks-2026-12-28.json",
  lang: "json",
  code: `{
  "app": "yonks",
  "version": 1,
  "exportedAt": "2026-12-28T19:45:12.034Z",
  "events": [
    {
      "id": "6f1c2a9e-8d4b-4c3e-9a51-2b7f0e4d8c13",
      "emoji": "🎂",
      "title": "Mum’s birthday",
      "date": "1956-05-04T00:00:00",
      "unit": "days",
      "color": "coral",
      "repeat": "yearly",
      "createdAt": "2026-12-27T10:02:41.518Z"
    },
    {
      "id": "b3e8d0f7-1c6a-4f29-8e45-7d9a2c5b1e60",
      "emoji": "🚀",
      "title": "Launch",
      "date": "2027-03-15T14:30:00",
      "unit": "combined",
      "color": "#2e8b57",
      "notes": "Ship it.",
      "createdAt": "2026-12-28T09:15:00.000Z"
    }
  ]
}`,
}

export const backupImport: Example = {
  file: "src/lib/backup.ts",
  lang: "ts",
  code: `export function fromBackup(text: string): YonkEvent[] | null {
  let data: unknown
  try {
    data = JSON.parse(text)
  } catch {
    return null
  }
  // The labelled file Export writes, or a bare array of events.
  const list = Array.isArray(data)
    ? data
    : typeof data === "object" &&
        data !== null &&
        (data as Partial<Backup>).app === "yonks" &&
        Array.isArray((data as Partial<Backup>).events)
      ? ((data as Backup).events as unknown[])
      : null
  if (!list) return null
  // Each event checked as storage is; dates with a zone made wall-clock.
  const events = list.filter(isYonkEvent).map(withLocalDate)
  return events.length === 0 && list.length > 0 ? null : events
}`,
}

export const colourSort: Example = {
  file: "src/lib/sort.ts",
  lang: "ts",
  code: `if (mode === "tint") {
  // Stable, so the events of one colour stay in date order.
  const place = new Map(byDate.map((e) => [e, colourPlace(e.color)]))
  return byDate.toSorted((a, b) => place.get(a)! - place.get(b)!)
}

// Round the wheel from coral to pink, then the greys, light to dark.
export function colourPlace(color: EventColor): number {
  const { l, c, h } = isCustomColor(color)
    ? hexToOklch(color)
    : parseOklch(COLORS[color].from)
  if (c < GREY) return 1000 + (1 - l)
  return (h - WHEEL_START + 360) % 360
}`,
}

export const sortable: Example = {
  file: "src/routes/index.tsx",
  lang: "tsx",
  code: `<Sortable
  value={events}
  getItemValue={(e) => e.id}
  getItemLabel={(e) => e.title}
  orientation="mixed"
  // Free to move: "mixed" keeps a card within its parent, which here is
  // its own list item, so it couldn't move at all.
  modifiers={[]}
  onValueChange={onReorder}
  onDragStart={() => setDragging(true)}
  onDragEnd={settle}
>
  <SortableContent render={<ul className="grid gap-4 sm:grid-cols-2" />}>
    {events.map((event) => (
      // No glide while dragging: the cards are in their places already.
      <CardItem key={event.id} layout={!dragging} …>
        <SortableItem value={event.id} render={<div />}>
          <EventCard
            event={event}
            handle={
              <SortableItemHandle aria-label={\`Move \${event.title}\`}>
                <GripVerticalIcon />
              </SortableItemHandle>
            }
          />
        </SortableItem>
      </CardItem>
    ))}
  </SortableContent>
  <SortableOverlay>{({ value }) => <EventCard … />}</SortableOverlay>
</Sortable>`,
}
