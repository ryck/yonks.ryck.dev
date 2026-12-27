import { useAppHotkeys, useHotkey } from "@tanstack/react-hotkeys"
import { createFileRoute } from "@tanstack/react-router"
import { AnimatePresence } from "motion/react"
import { Suspense, lazy, useEffect, useMemo, useRef, useState } from "react"

import { SiteShell } from "@/components/site-shell"
import {
  EventSearch,
  SEARCH_FROM,
  searchEvents,
} from "@/components/yonks/event-search"
import { exportEvents, useImport } from "@/components/yonks/backup-actions"
import { CommandPalette } from "@/components/yonks/command-palette"
import { NewButtonGroup } from "@/components/yonks/new-button-group"
import { ShortcutsDialog } from "@/components/yonks/shortcuts-dialog"
import { EventCard } from "@/components/yonks/event-card"
import { CardItem, useCardReveal } from "@/components/yonks/card-motion"
import { SuggestionsCard } from "@/components/yonks/suggestions-card"
import { toast } from "sonner"

import { useEvents } from "@/hooks/use-events"
import { clearHash, useHash } from "@/hooks/use-hash"
import { useNow } from "@/hooks/use-now"
import { type YonkEvent, sortEvents } from "@/lib/events"
import { SITE_DESCRIPTION, SITE_TITLE, jsonLd, seo } from "@/lib/seo"
import { decodeShare } from "@/lib/share"
import { site } from "@/lib/site"
import { addEvent, removeEvent, restoreEvent, updateEvent } from "@/lib/store"
import { cn } from "cn"

export const Route = createFileRoute("/")({
  head: () => ({
    ...seo({ title: SITE_TITLE, description: SITE_DESCRIPTION, path: "/" }),
    scripts: [
      jsonLd({
        "@type": "WebApplication",
        name: site.name,
        url: `${site.url}/`,
        description: SITE_DESCRIPTION,
        applicationCategory: "UtilitiesApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        offers: { "@type": "Offer", price: "0", priceCurrency: "GBP" },
        author: { "@type": "Person", name: "ryck", url: "https://ryck.dev" },
      }),
    ],
  }),
  component: Home,
})

/**
 * The dialog, with its emoji, time and colour pickers, is the heaviest code
 * on the page and only needed once something opens it: it loads on its own,
 * fetched in idle time after the page is up.
 */
const loadDialog = () => import("@/components/yonks/event-dialog")
const EventDialog = lazy(() =>
  loadDialog().then((m) => ({ default: m.EventDialog }))
)

/** Units that move within a minute tick every second; the rest every minute. */
const FAST_UNITS = new Set(["minutes", "hours", "combined"])

function Home() {
  const events = useEvents()
  const fast = events?.some((e) => FAST_UNITS.has(e.unit)) ?? false
  const now = useNow(fast ? 1000 : 60_000)

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<YonkEvent | undefined>()
  const hash = useHash()
  const shared = useMemo(() => decodeShare(hash), [hash])

  const sorted = useMemo(
    () => (events ? sortEvents(events, now) : null),
    [events, now]
  )

  const firstVisit = !sorted || sorted.length === 0
  const beforeRead = sorted ? undefined : "[[data-has-events]_&]:hidden"

  // Mounted from its first opening on, so it can animate closed after.
  const [dialogUsed, setDialogUsed] = useState(false)
  useEffect(() => {
    const idle = window.requestIdleCallback ?? ((fn) => setTimeout(fn, 1))
    idle(() => void loadDialog())
  }, [])

  function openDialog(event?: YonkEvent) {
    setEditing(event)
    setDialogUsed(true)
    setDialogOpen(true)
  }

  function openNew() {
    openDialog()
  }

  const [shortcutsOpen, setShortcutsOpen] = useState(false)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [query, setQuery] = useState("")
  const searchRef = useRef<HTMLInputElement>(null)
  const searchable = (sorted?.length ?? 0) > SEARCH_FROM
  const shown = useMemo(
    () => (sorted && searchable ? searchEvents(sorted, query) : sorted),
    [sorted, searchable, query]
  )

  const picker = useImport()
  const hasEvents = (sorted?.length ?? 0) > 0
  const hotkeys = useAppHotkeys()
  useHotkey(hotkeys["events.new"], openNew)
  useHotkey(hotkeys["events.search"], () => searchRef.current?.focus(), {
    enabled: searchable,
  })
  useHotkey(hotkeys["events.import"], picker.open)
  useHotkey(hotkeys["events.export"], exportEvents, { enabled: hasEvents })
  useHotkey(hotkeys["shortcuts.open"], () => setShortcutsOpen(true))
  useHotkey(hotkeys["palette.open"], () => setPaletteOpen((open) => !open))

  return (
    <SiteShell>
      <main className="mx-auto max-w-5xl px-6 py-10 sm:py-14">
        {/*
          The introduction and the suggestions are for a first visit: once
          there is an event, the events are the page. They are prerendered,
          for crawlers, and until storage has been read they hide under
          `data-has-events` (hasEventsScript), so they never flash up and away
          for someone with events.
        */}
        {firstVisit ? (
          <div className={beforeRead}>
            <h1 className="font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
              Count the moments that count.
            </h1>
            <p className="mt-2 max-w-md text-muted-foreground">
              The days to what’s coming and since what’s been, kept in this
              browser and nowhere else.
            </p>
          </div>
        ) : (
          <h1 className="sr-only">Your events</h1>
        )}

        {sorted && sorted.length > 0 && (
          <div className="flex items-center justify-end gap-3">
            {searchable && (
              <EventSearch
                value={query}
                onChange={setQuery}
                inputRef={searchRef}
              />
            )}
            <NewButtonGroup
              onNew={openNew}
              onShortcuts={() => setShortcutsOpen(true)}
              canExport
            />
          </div>
        )}

        {firstVisit && (
          <SuggestionsCard
            className={cn("mt-10", beforeRead)}
            title="Nothing counted yet"
            description="Start from a suggestion, or add your own."
            action={
              <NewButtonGroup
                onNew={openNew}
                onShortcuts={() => setShortcutsOpen(true)}
                canExport={false}
              />
            }
          />
        )}

        {shown && shown.length > 0 && (
          <EventList events={shown} now={now} onEdit={openDialog} />
        )}
        {shown?.length === 0 && sorted && sorted.length > 0 && (
          <p className="mt-10 text-center text-muted-foreground">
            No events match “{query.trim()}”.
          </p>
        )}
      </main>

      <ShortcutsDialog open={shortcutsOpen} onOpenChange={setShortcutsOpen} />
      <CommandPalette
        open={paletteOpen}
        onOpenChange={setPaletteOpen}
        onNew={openNew}
        onSearch={searchable ? () => searchRef.current?.focus() : undefined}
        onShortcuts={() => setShortcutsOpen(true)}
        onImport={picker.open}
        canExport={hasEvents}
      />
      {picker.input}

      <Suspense fallback={null}>
        {/* A share link (#add=…) offers its event, until added or dismissed. */}
        {shared && (
          <EventDialog
            open
            onOpenChange={(open) => {
              if (!open) clearHash()
            }}
            template={shared}
            onSave={(draft) => {
              addEvent(draft)
              clearHash()
            }}
          />
        )}
        {dialogUsed && (
          <EventDialog
            open={dialogOpen}
            onOpenChange={setDialogOpen}
            initial={editing}
            onSave={(draft) =>
              editing ? updateEvent(editing.id, draft) : addEvent(draft)
            }
          />
        )}
      </Suspense>
    </SiteShell>
  )
}

/** Deletes at once, with a few seconds to change your mind. */
function deleteEvent(event: YonkEvent) {
  const removed = removeEvent(event.id)
  if (!removed) return
  toast(`Deleted “${event.title}”`, {
    icon: <span aria-hidden>{event.emoji}</span>,
    action: { label: "Undo", onClick: () => restoreEvent(removed) },
  })
}

/**
 * The events, mounted once storage has been read, so the cards there then are
 * the ones that fade in as they come into view.
 */
function EventList({
  events,
  now,
  onEdit,
}: {
  events: YonkEvent[]
  now: Date
  onEdit: (event: YonkEvent) => void
}) {
  const reveal = useCardReveal(events.map((e) => e.id))
  return (
    <ul className="mt-6 grid gap-4 sm:grid-cols-2">
      {/* Cards fade in, and glide to their places as others come and go. */}
      <AnimatePresence mode="popLayout">
        {events.map((event) => (
          <CardItem key={event.id} id={event.id} reveal={reveal}>
            <EventCard
              event={event}
              now={now}
              className="h-[100%]"
              onEdit={() => onEdit(event)}
              onDelete={() => deleteEvent(event)}
            />
          </CardItem>
        ))}
      </AnimatePresence>
    </ul>
  )
}
