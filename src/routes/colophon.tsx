import { createFileRoute } from "@tanstack/react-router"
import type { ReactNode } from "react"

import { Eyebrow } from "@/components/eyebrow"
import {
  PageContentsBar,
  PageContentsBody,
  usePageContents,
} from "@/components/page-contents"
import { SiteShell } from "@/components/site-shell"
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
} from "@/components/ui/code-block"
import * as code from "@/data/colophon-code"
import type { Example } from "@/data/colophon-code"
import { useHighlightedCode } from "@/hooks/use-highlighted-code"
import type { TableOfContentsItem } from "@/hooks/use-table-of-contents"
import { textLink } from "@/lib/link"
import { pageTitle, seo } from "@/lib/seo"

const TITLE = pageTitle("Colophon")
const DESCRIPTION =
  "How yonks was made: the stack, keeping dates in the browser's own time, and what went wrong along the way."

// Not linked from anywhere: found by those who go looking.
export const Route = createFileRoute("/colophon")({
  head: () =>
    seo({ title: TITLE, description: DESCRIPTION, path: "/colophon" }),
  component: Colophon,
})

const toc: TableOfContentsItem[] = [
  { id: "what", title: "What it is", depth: 2 },
  { id: "stack", title: "The stack", depth: 2 },
  { id: "storage", title: "Kept in the browser", depth: 2 },
  { id: "hydration", title: "Static HTML, private data", depth: 3 },
  { id: "backups", title: "Export and import", depth: 3 },
  { id: "dates", title: "Dealing with dates", depth: 2 },
  { id: "wall-clock", title: "Wall-clock time", depth: 3 },
  { id: "leap-days", title: "Every year, and 29 February", depth: 3 },
  { id: "counting", title: "Counting, with date-fns", depth: 3 },
  { id: "milestones", title: "Milestones", depth: 3 },
  { id: "two-zones", title: "Tested in two zones", depth: 3 },
  { id: "conventions", title: "Your conventions", depth: 3 },
  { id: "ticking", title: "Ticking on the minute", depth: 3 },
  { id: "cards", title: "The cards", depth: 2 },
  { id: "colour", title: "Any colour, readable", depth: 3 },
  { id: "microformats", title: "Microformats", depth: 3 },
  { id: "phones", title: "On a phone", depth: 3 },
  { id: "sorting", title: "Sorting", depth: 2 },
  { id: "orders", title: "Four orders", depth: 3 },
  { id: "dragging", title: "Dragging, by any means", depth: 3 },
  { id: "keyboard", title: "Keyboard first", depth: 2 },
  { id: "performance", title: "Performance", depth: 2 },
  { id: "testing", title: "Testing", depth: 2 },
  { id: "pitfalls", title: "Common pitfalls", depth: 2 },
  { id: "credits", title: "Credits", depth: 2 },
]

function Colophon() {
  const contents = usePageContents(toc)

  return (
    <SiteShell>
      <main className="mx-auto w-full max-w-3xl px-6 pt-14 pb-24">
        <Eyebrow>Colophon</Eyebrow>
        <h1 className="mt-4 font-heading text-4xl font-medium tracking-tight text-balance">
          How yonks was made.
        </h1>
        <p className="mt-4 text-pretty text-muted-foreground">
          The stack behind this day counter, how it keeps every date in your
          browser’s own time, and the mistakes made on the way, with the code
          that fixed them.
        </p>

        <PageContentsBar {...contents} />
        <PageContentsBody {...contents}>
          <Section id="what" title="What it is">
            <P>
              yonks counts the days since something happened, or until it does:
              a birthday, a launch, the Moon landing. Each event gets an emoji,
              a colour and a unit, and the count is the card. There are no
              accounts and no server: the events stay in the browser that made
              them.
            </P>
            <Shot
              name="first-visit"
              width={1120}
              height={760}
              alt="The yonks home page on a first visit: the tagline, and suggested events to add."
            >
              A first visit: an introduction, and suggestions to start from.
            </Shot>
            <Shot
              name="events"
              width={1120}
              height={760}
              alt="Six event cards in two columns, each a colour gradient with an emoji, a count and a title."
            >
              Some events. Each colour becomes a gradient, and the badge says
              whether it counts since or until.
            </Shot>
          </Section>

          <Section id="stack" title="The stack">
            <P>
              The same as the other ryck.dev sites, so they read as one family
              and share their chrome: the header, footer, theme toggle and
              palette.
            </P>
            <ul className="mt-4 grid gap-2 text-pretty [&>li]:ps-1">
              <Item name="TanStack Start">
                with React 19, prerendered to static HTML at build time.
              </Item>
              <Item name="Tailwind CSS v4">
                and shadcn/ui on Base UI, with reUI’s emoji, colour and time
                pickers.
              </Item>
              <Item name="date-fns">for all date maths.</Item>
              <Item name="TanStack Hotkeys">
                for keyboard shortcuts, and cmdk for the command palette.
              </Item>
              <Item name="Motion">
                for cards that spring in and out of the list, fading in a few at
                a time on load, and the glow that follows the pointer across a
                card.
              </Item>
              <Item name="Vitest, Playwright and Storybook">
                for unit, browser and component tests, with axe checking
                accessibility in each.
              </Item>
              <Item name="oxlint and oxfmt">
                for linting and formatting, and Vercel to host it.
              </Item>
            </ul>
            <P>
              Every page is HTML before anyone asks for it. With no data on a
              server, a server would have nothing to add, and the deploy is a
              folder of files.
            </P>
            <Code example={code.prerender} />
          </Section>

          <Section id="storage" title="Kept in the browser">
            <P>
              Events live in <C>localStorage</C> under one key, read through a
              small store that React subscribes to. Nothing is sent anywhere; to
              move them to another browser, there’s an export to a file, or a
              share link that carries one event in its URL.
            </P>
            <Sub id="hydration" title="Static HTML, private data">
              <P>
                Prerendering and private data pull in opposite directions. The
                build can’t know what’s in your storage, so the HTML it makes
                has to be right for everyone. The store says so: until the page
                has hydrated, the events are <C>null</C>, not an empty list, and
                nothing that depends on them, or on the current time, renders.
              </P>
              <Code example={code.eventsHook} />
              <P>
                The first-visit content is the exception. It’s prerendered, so
                search engines see what the site is, but someone with events
                shouldn’t see it flash up before their cards. A tiny script in
                the head checks storage before the first paint and marks the
                page, and that content hides under the mark.
              </P>
              <Code example={code.hasEvents} />
              <Code example={code.hasEventsCss} />
            </Sub>
            <Sub id="backups" title="Export and import">
              <P>
                With nothing on a server, moving to another browser or keeping a
                copy is up to you: Export saves every event to a file named for
                the day, <C>yonks-2026-12-28.json</C>, and Import reads one
                back. The file never leaves the browser either way: Export
                builds it in memory and downloads it, Import reads it with{" "}
                <C>file.text()</C>.
              </P>
              <P>
                It’s plain JSON, readable and easy to edit by hand: a small
                label, so Import can tell its own files, and the events as
                they’re stored. Dates are wall-clock time, with no timezone, so
                a birthday stays on its day when the file is opened on the other
                side of the world. <C>repeat</C>, <C>notes</C> and{" "}
                <C>suggestion</C> appear only when set, and a colour is a
                preset’s name or a hex code.
              </P>
              <Code example={code.backupFile} />
              <P>
                Import is forgiving about the shape and strict about each event.
                It takes the labelled file or a bare array of events, checks
                every event the way storage is checked, drops any that don’t
                pass, and refuses the file only if none do. Dates written with a
                timezone, by older versions or by hand, become the time they
                showed in this browser. An event with an id already here
                replaces it, so importing the same file twice changes nothing.
              </P>
              <Code example={code.backupImport} />
            </Sub>
          </Section>

          <Section id="dates" title="Dealing with dates">
            <P>
              The hardest part of a date counter is, unsurprisingly, dates. The
              rule that came out of it: every date is shown and counted in the
              browser’s own timezone, always.
            </P>
            <Sub id="wall-clock" title="Wall-clock time">
              <P>
                The first version stored dates with <C>toISOString()</C>, which
                is UTC. That’s right for a moment in time, and wrong for a
                birthday: export your events in Auckland, import them in Los
                Angeles, and Christmas moves to the 24th.
              </P>
              <Code example={code.wrongIso} />
              <P>
                So an event’s date is stored as wall-clock time with no zone,
                the way you’d write it on paper, and read in whichever zone the
                browser is in.
              </P>
              <Code example={code.wallClock} />
              <P>
                Dates saved the old way, and those in old backups and share
                links, are converted as they’re read, to the time they showed in
                this browser.
              </P>
              <Code example={code.localDate} />
            </Sub>
            <Sub id="leap-days" title="Every year, and 29 February">
              <P>
                A yearly event counts to its next time round, and the card adds
                which time it is: “Mum’s birthday · 71st”. Finding the next one
                means moving a date to another year, and the obvious way does
                the wrong thing on a leap day.
              </P>
              <Code example={code.anniversary} />
            </Sub>
            <Sub id="counting" title="Counting, with date-fns">
              <P>
                The counts started as hand-written maths and moved to date-fns:
                months and years differ in length, and its{" "}
                <C>differenceInMonths</C> and <C>addMonths</C> already know by
                how much. Days are whole days, so “since midnight yesterday” is
                one day however late it is.
              </P>
              <P>
                One cost to watch: date-fns’ <C>format</C> brings its whole
                locale machinery, almost 7 KB. Machine-readable dates use{" "}
                <C>lightFormat</C>, and everything people read uses{" "}
                <C>Intl.DateTimeFormat</C>, which the browser already has.
              </P>
            </Sub>
            <Sub id="milestones" title="Milestones">
              <P>
                Hover over a count (or tap it, on a phone) to see it in every
                other unit, and the next round numbers it reaches: no more than
                three, soonest first, each with its date.
              </P>
              <Code example={code.milestones} />
              <Shot
                name="units"
                width={342}
                height={386}
                alt="A popover over the Moon landing card: the count in minutes, hours, days, weeks, months and years, then three milestones with their dates."
                narrow
              >
                The Moon landing in every unit, and its next milestones.
              </Shot>
            </Sub>
            <Sub id="two-zones" title="Tested in two zones">
              <P>
                A timezone bug passes every test run in UTC. So the unit tests
                run twice, in Auckland and Los Angeles, either side of the date
                line, and the browser tests do the same: the desktop run in one
                zone, the phone run in the other.
              </P>
              <Code example={code.twoZones} />
            </Sub>
            <Sub id="conventions" title="Your conventions">
              <P>
                The calendar starts its week, and the clock counts its hours, as
                your browser’s language and region do: Monday and 24 hours in
                the UK, Sunday and am/pm in the US, Saturday in Egypt. The site
                is in English, so a French browser gets French conventions, with
                Monday first and a 24-hour clock, but English month names; an
                English one gets its own spelling of dates, “Mar 15” or “15
                Mar”.
              </P>
              <P>
                The locale is the one the browser formats dates in,{" "}
                <C>Intl.DateTimeFormat().resolvedOptions().locale</C>, not the
                first of <C>navigator.languages</C>: those are the languages it
                asks sites for, and can differ. Chrome set to ask for American
                English can still format dates the British way, and it’s the
                formats that matter here. <C>Intl.Locale</C> knows each region’s
                first day, except in Firefox, which gets a short table instead.
                The prerendered page can’t know any of this, so it assumes
                British conventions until hydration, through{" "}
                <C>useSyncExternalStore</C>, and the two renders match.
              </P>
              <Code example={code.conventions} />
            </Sub>
            <Sub id="ticking" title="Ticking on the minute">
              <P>
                Counts move on their own, so the page re-renders on a timer. It
                used to tick every second whenever a card counted in minutes, as
                a timer started when the page loaded and repeating every minute
                could show a count up to 59 seconds late. Nothing on the page
                shows seconds, so that was sixty renders a minute for one
                change.
              </P>
              <P>
                Now the clock waits for the next whole minute, then ticks once a
                minute after that: counts change exactly when they should, and a
                tab back from the background catches up at once.
              </P>
              <Code example={code.minuteClock} />
              <P>
                The ticks had a second cost. Each one re-rendered the open event
                dialog, and shadcn’s Calendar defines its month and year
                dropdowns inline, so every re-render remounted them, and closed
                them as you opened them. The dialog now hands its form callbacks
                that never change and memoises it, so the page’s ticks stop at
                the dialog; the preview keeps its own clock.
              </P>
              <Code example={code.stableForm} />
              <P>
                Both have tests that run on a fake clock. One focuses the month
                dropdown and runs three minutes of ticks past it; the other
                checks a count changes the moment the minute turns, which a
                clock timed from the page load would miss.
              </P>
              <Code example={code.clockTest} />
            </Sub>
          </Section>

          <Section id="cards" title="The cards">
            <Sub id="colour" title="Any colour, readable">
              <P>
                Nine colours are tuned by hand, and the tenth is any colour you
                pick. White text has to stay readable on whatever that is, so a
                custom colour is pulled into the same lightness band as the
                presets, in CSS, with relative colours.
              </P>
              <Code example={code.gradient} />
              <Shot
                name="dialog"
                width={448}
                height={712}
                alt="The new event dialog: a live preview card, then the icon, title, date, time, repeat switch, unit, colour and notes fields."
                narrow
              >
                Adding an event, with its card previewed as you go.
              </Shot>
            </Sub>
            <Sub id="microformats" title="Microformats">
              <P>
                Each card is an <C>h-event</C>, so tools that read microformats
                can pick events off the page. The catch: microformats parsers
                treat any class starting with <C>h-</C> as a type, and Tailwind
                has a lot of those.
              </P>
              <Code example={code.microformats} />
            </Sub>
            <Sub id="phones" title="On a phone">
              <P>
                Long counts were the problem: 30,209,937 minutes ran under the
                card’s menu. Counts now size by the card, not the screen. A
                yearly title that wraps keeps its ordinal right after its last
                word: in a box of its own, the ordinal had drifted to the card’s
                far edge.
              </P>
              <Code example={code.containerCount} />
              <Shot
                name="phone"
                width={390}
                height={844}
                alt="The events on a phone: one column of cards, each count fitting its card."
                narrow
              >
                The same events on a phone.
              </Shot>
            </Sub>
          </Section>

          <Section id="sorting" title="Sorting">
            <P>
              Tabs above the list choose its order, and the list is their panel,
              so a screen reader hears it as one. The choice is kept in{" "}
              <C>localStorage</C> beside the events; on a phone the tabs are
              icons, with their names kept for screen readers.
            </P>
            <Sub id="orders" title="Four orders">
              <P>
                Date, the default, puts what’s coming first, soonest at the top,
                then what’s been, most recent first; a yearly event goes by its
                next time round. A–Z uses an <C>Intl.Collator</C>, so case
                doesn’t matter and “Event 9” comes before “Event 10”. Custom is
                the order the events are kept in, which a drag sets, and a new
                event goes to its top.
              </P>
              <P>
                Tint, the card’s colour, goes round the colour wheel, from coral
                to pink, with the greys last. A preset has its hue written down;
                a colour picked by hand is a hex code, so it’s turned into
                OKLCH, the space the presets are written in, to find its place
                among them. A sea green lands between lime and teal. The sort is
                stable over the date order, so the events of one colour keep
                theirs.
              </P>
              <Code example={code.colourSort} />
            </Sub>
            <Sub id="dragging" title="Dragging, by any means">
              <P>
                Each card has a grip under its menu, shown on hover or focus,
                and always on a touch screen. It’s DiceUI’s Sortable, on
                dnd-kit: a mouse drags after moving 4 pixels, a finger after
                holding for a quarter of a second, so a tap still opens the
                card, and from the keyboard Space picks a card up, the arrows
                move it and Space puts it down. Every step is announced:
                “Grabbed Bravo, position 2 of 4.” A copy of the card follows the
                pointer, and its place shows faded where it will land.
              </P>
              <P>
                Dropping a card from any other order makes the order you see the
                custom one, and switches to it, with an Undo in a toast to go
                back. Searching hides the grips: moving a card among the matches
                would leave its place among the rest unclear.
              </P>
              <Code example={code.sortable} />
              <P>
                The tests drag by grip with the mouse, and move cards from the
                keyboard waiting, at each key, for what a screen reader hears,
                rather than for a fixed time.
              </P>
            </Sub>
          </Section>

          <Section id="keyboard" title="Keyboard first">
            <P>
              Everything has a shortcut, defined once and read by the shortcuts
              dialog (<C>?</C>), the command palette (<C>⌘K</C>) and the
              tooltips. Two-letter shortcuts are an action’s initials, as on
              ryck.dev: N then E for a new event, E then E to export, S then D,
              A, T or C to sort by date, A–Z, tint or your own order.
            </P>
            <Code example={code.hotkeys} />
            <Shot
              name="palette"
              width={384}
              height={347}
              alt="The command palette: Events, Backup and General groups, each command with its keys."
              narrow
            >
              The command palette, with each command’s keys.
            </Shot>
            <P>
              One bug here wasn’t a bug. “The arrow keys don’t work in the
              palette” turned out to be a colour: in dark mode the selected
              item’s background was exactly the palette’s, so the selection
              moved, unseen.
            </P>
            <Code example={code.selection} />
          </Section>

          <Section id="performance" title="Performance">
            <P>
              The first page load came down from 344 KB of JavaScript, gzipped,
              to about 243 KB. Most of that was one change: the event dialog,
              with its emoji, colour and time pickers, loads on its own, in idle
              time after the page is up.
            </P>
            <Code example={code.lazyDialog} />
            <P>
              After one visit the site works offline: a service worker caches
              the pages and everything they load. Its cache is named after the
              build, so a new release never serves yesterday’s files.
            </P>
            <Code example={code.stamp} />
          </Section>

          <Section id="testing" title="Testing">
            <P>
              Three layers, all in CI. Vitest covers the date maths, storage,
              backups, share links and calendar files. Playwright runs the built
              site in a desktop and a phone browser, failing on any console
              error, with axe scanning each page in light and dark. Storybook
              has a story for every component, each one also a test.
            </P>
            <P>
              When a layout bug is fixed, it gets a story that fails if it comes
              back. Both phone bugs above have one, checked against the old code
              to be sure they catch it.
            </P>
            <Code example={code.story} />
            <P>
              Tests find things the way people do, by role and name, never by
              class: a class changes with the styling, and the test breaks for
              no reason.
            </P>
            <Code example={code.roles} />
          </Section>

          <Section id="pitfalls" title="Common pitfalls">
            <ul className="mt-4 grid gap-4 text-pretty">
              <Pitfall title="toISOString() for a calendar date">
                It’s UTC: a date saved in one zone moves in another. Store
                wall-clock time, and read it in the browser’s zone.
              </Pitfall>
              <Pitfall title="setYear on 29 February">
                It rolls on to 1 March in a normal year. <C>addYears</C> clamps
                to the 28th.
              </Pitfall>
              <Pitfall title="Rendering the time on the server">
                Prerendered HTML has no “now” and no storage. Render nothing
                that needs either until the page has hydrated, or the HTML and
                the first render disagree.
              </Pitfall>
              <Pitfall title="Tailwind’s h- classes on a microformat">
                <C>h-full</C> reads as a microformat type. Use <C>h-[100%]</C>.
              </Pitfall>
              <Pitfall title="A selection the same colour as its list">
                Check focus and selection states in both themes: the dark
                palette’s muted colour matched its popover exactly.
              </Pitfall>
              <Pitfall title="Separators inside a listbox">
                A list box may hold options and groups, nothing else. The
                palette’s dividing lines are hidden from screen readers.
              </Pitfall>
              <Pitfall title="Headings that skip a level">
                Card titles were h3 straight under the page’s h1. They’re h2
                now, and h3 only under a group’s heading.
              </Pitfall>
              <Pitfall title="Flex swallowing a space">
                A space between flex items isn’t laid out, and isn’t read
                either: “birthday· 71st”. Keep a real space in the text and let
                the gap do the spacing.
              </Pitfall>
              <Pitfall title="Re-rendering a form on a timer">
                A parent that ticks re-renders its children, and a component
                that defines its parts inline remounts them: open dropdowns
                close. Keep ticking state low in the tree, and give forms stable
                callbacks.
              </Pitfall>
              <Pitfall title="A timer that starts with the page">
                A one-minute interval started on load can be 59 seconds late.
                Wait for the turn of the minute, then tick.
              </Pitfall>
              <Pitfall title="A drag kept inside its own box">
                DiceUI’s Sortable, laid out as a grid, keeps the card in hand
                within its parent element. Each card’s parent is its own
                animated list item, exactly its size, so the card couldn’t move
                at all. The list passes no modifiers, and switches off Motion’s
                glide for the frame a drop lands in, so the card doesn’t move
                twice.
              </Pitfall>
              <Pitfall title="A CDN nobody chose">
                The emoji picker fetched its data from jsDelivr by default,
                which no one had decided: it sent every visitor to a third
                party, broke offline, and failed CI during an outage. The site
                now serves its own copy, from a pinned package.
              </Pitfall>
              <Pitfall title="A fixed service worker cache name">
                Every release piles new files into the same cache. Name the
                cache after the build.
              </Pitfall>
              <Pitfall title="Selecting elements by class in tests">
                It couples the tests to the styling. Use roles and names, or a
                test id where nothing else fits.
              </Pitfall>
            </ul>
          </Section>
          <Section id="credits" title="Credits">
            <P>
              The idea, and the name, come from{" "}
              <a href="https://yonks.app" className={textLink}>
                Yonks
              </a>
              , the day counter for iPhone and Android by Stefan Grund. This is
              an unofficial web version, made because the app was worth having
              in a browser too. Thank you, Stefan, for the inspiration.
            </P>
          </Section>
        </PageContentsBody>
      </main>
    </SiteShell>
  )
}

function Section({
  id,
  title,
  children,
}: {
  id: string
  title: string
  children: ReactNode
}) {
  return (
    <section aria-labelledby={id} className="mt-16 first:mt-12">
      <h2
        id={id}
        className="font-heading text-2xl font-semibold tracking-tight text-primary"
      >
        {title}
      </h2>
      {children}
    </section>
  )
}

function Sub({
  id,
  title,
  children,
}: {
  id: string
  title: string
  children: ReactNode
}) {
  return (
    <>
      <h3
        id={id}
        className="mt-10 font-heading text-lg font-semibold text-primary"
      >
        {title}
      </h3>
      {children}
    </>
  )
}

function P({ children }: { children: ReactNode }) {
  return <p className="mt-4 leading-relaxed text-pretty">{children}</p>
}

/** Inline code. */
function C({ children }: { children: ReactNode }) {
  return (
    <code className="rounded bg-muted px-1 py-0.5 font-mono text-[0.875em]">
      {children}
    </code>
  )
}

function Item({ name, children }: { name: string; children: ReactNode }) {
  return (
    <li className="list-inside list-disc marker:text-muted-foreground">
      <strong className="font-medium">{name}</strong> {children}
    </li>
  )
}

function Pitfall({ title, children }: { title: string; children: ReactNode }) {
  return (
    <li className="rounded-lg border p-4">
      <strong className="block font-medium">{title}</strong>
      <span className="mt-1 block leading-relaxed text-muted-foreground">
        {children}
      </span>
    </li>
  )
}

/** A code example, highlighted in the browser once the page is up. */
function Code({ example }: { example: Example }) {
  const lines = useHighlightedCode(example.code, example.lang)
  return (
    <CodeBlock className="mt-5">
      <CodeBlockHeader>
        <CodeBlockTitle className="font-mono text-xs">
          {example.file}
        </CodeBlockTitle>
        <CodeBlockActions>
          <CodeBlockCopyButton value={example.code} />
        </CodeBlockActions>
      </CodeBlockHeader>
      <CodeBlockContent>
        {lines.map((line, index) => (
          // Lines are keyed by place: they never move.
          // oxlint-disable-next-line react/no-array-index-key
          <CodeBlockLine key={index}>{line}</CodeBlockLine>
        ))}
      </CodeBlockContent>
    </CodeBlock>
  )
}

/**
 * A screenshot in the theme the page is in: both are in the page, and the
 * other one is hidden. Made by `pnpm colophon:shots`.
 */
function Shot({
  name,
  width,
  height,
  alt,
  narrow = false,
  children,
}: {
  name: string
  width: number
  height: number
  alt: string
  narrow?: boolean
  children: ReactNode
}) {
  const img = "w-full rounded-xl border bg-muted"
  return (
    <figure className={narrow ? "mx-auto mt-6 max-w-sm" : "mt-6"}>
      {(["light", "dark"] as const).map((theme) => (
        <img
          key={theme}
          src={`/colophon/${name}-${theme}.webp`}
          width={width}
          height={height}
          alt={alt}
          loading="lazy"
          decoding="async"
          className={
            theme === "light"
              ? `${img} dark:hidden`
              : `${img} hidden dark:block`
          }
        />
      ))}
      <figcaption className="mt-2 text-center text-sm text-muted-foreground">
        {children}
      </figcaption>
    </figure>
  )
}
