import { useAppHotkeys, useHotkey } from "@tanstack/react-hotkeys"
import { createFileRoute } from "@tanstack/react-router"
import { GripVerticalIcon } from "lucide-react"
import { AnimatePresence } from "motion/react"
import {
  Suspense,
  lazy,
  useEffect,
  useMemo,
  useRef,
  useState,
  useEffectEvent,
} from "react"

import { SiteShell } from "@/components/site-shell"
import {
  Sortable,
  SortableContent,
  SortableItem,
  SortableItemHandle,
  SortableOverlay,
} from "@/components/ui/sortable"
import { SortTabs } from "@/components/yonks/sort-tabs"
import { Tabs, TabsContent } from "@/components/ui/tabs"
import {
  EventSearch,
  SEARCH_FROM,
  searchEvents,
} from "@/components/yonks/event-search"
import { NewButtonGroup } from "@/components/yonks/new-button-group"
import { EventCard } from "@/components/yonks/event-card"
import { CardItem, useCardReveal } from "@/components/yonks/card-motion"
import { SuggestionsCard } from "@/components/yonks/suggestions-card"
import { toast } from "sonner"

import { useEvents } from "@/hooks/use-events"
import { clearHash, useHash } from "@/hooks/use-hash"
import { useNow } from "@/hooks/use-now"
import { useSortMode } from "@/hooks/use-sort-mode"
import type { YonkEvent } from "@/lib/events"
import { useConventions } from "@/lib/locale"
import { type SortMode, arrange, isSortMode, setSortMode } from "@/lib/sort"
import { SITE_DESCRIPTION, SITE_TITLE, jsonLd, seo } from "@/lib/seo"
import { decodeShare } from "@/lib/share"
import { type PageRequest, onRequests } from "@/lib/page-requests"
import { site } from "@/lib/site"
import {
  addEvent,
  removeEvent,
  reorderEvents,
  restoreEvent,
  updateEvent,
} from "@/lib/store"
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

function Home() {
  const events = useEvents()
  const now = useNow()

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<YonkEvent | undefined>()
  const hash = useHash()
  const shared = useMemo(() => decodeShare(hash), [hash])

  const mode = useSortMode()
  const { display } = useConventions()
  const sorted = useMemo(
    () => (events ? arrange(events, mode, now, display) : null),
    [events, mode, now, display]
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

  const [query, setQuery] = useState("")
  const searchRef = useRef<HTMLInputElement>(null)
  const searchable = (sorted?.length ?? 0) > SEARCH_FROM
  const shown = useMemo(
    () => (sorted && searchable ? searchEvents(sorted, query) : sorted),
    [sorted, searchable, query]
  )

  const tabbed = (sorted?.length ?? 0) > 1
  const results = (
    <>
      {shown && shown.length > 0 && (
        <EventList
          events={shown}
          now={now}
          onEdit={openDialog}
          sortable={shown === sorted && shown.length > 1}
          onReorder={(next) => reorder(next, mode)}
        />
      )}
      {shown?.length === 0 && (
        <p className="mt-10 text-center text-muted-foreground">
          No events match “{query.trim()}”.
        </p>
      )}
    </>
  )

  // Search is the one shortcut of this page's own; the rest are app-wide
  // (AppCommands), and ask for New and Search through page requests.
  const hotkeys = useAppHotkeys()
  useHotkey(hotkeys["events.search"], () => searchRef.current?.focus(), {
    enabled: searchable,
  })
  const onRequest = useEffectEvent((what: PageRequest) => {
    if (what === "new") openDialog()
    else searchRef.current?.focus()
  })
  useEffect(() => onRequests(onRequest), [])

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

        {/*
          The sort tabs and the list they order, its panel. With one event
          there's nothing to sort, so no tabs.
        */}
        {sorted && sorted.length > 0 && (
          <Tabs
            value={mode}
            onValueChange={(value) => {
              if (isSortMode(value)) setSortMode(value)
            }}
            className="gap-0"
          >
            <div className="flex flex-wrap items-center gap-3">
              {tabbed && <SortTabs />}
              <div className="ml-auto flex items-center gap-3">
                {searchable && (
                  <EventSearch
                    value={query}
                    onChange={setQuery}
                    inputRef={searchRef}
                  />
                )}
                <NewButtonGroup onNew={openNew} canExport />
              </div>
            </div>
            {tabbed ? (
              <TabsContent value={mode} className="text-base">
                {results}
              </TabsContent>
            ) : (
              results
            )}
          </Tabs>
        )}

        {firstVisit && (
          <SuggestionsCard
            className={cn("mt-10", beforeRead)}
            title="Nothing counted yet"
            description="Start from a suggestion, or add your own."
            action={<NewButtonGroup onNew={openNew} canExport={false} />}
          />
        )}
      </main>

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

/**
 * Keeps the order a drag left, as the custom order. From another order, that
 * switches to custom, with a moment to go back.
 */
function reorder(events: YonkEvent[], from: SortMode) {
  reorderEvents(events.map((e) => e.id))
  if (from === "custom") return
  setSortMode("custom")
  toast("Sorted by hand", {
    description: "Your own order, kept as Custom.",
    action: { label: "Undo", onClick: () => setSortMode(from) },
  })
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
 * the ones that fade in as they come into view. Each can be dragged by its
 * grip, unless `sortable` is off (while searching).
 */
function EventList({
  events,
  now,
  onEdit,
  sortable,
  onReorder,
}: {
  events: YonkEvent[]
  now: Date
  onEdit: (event: YonkEvent) => void
  sortable: boolean
  onReorder: (events: YonkEvent[]) => void
}) {
  const reveal = useCardReveal(events.map((e) => e.id))
  // While a drag is on, and for the frame that drops it, the cards don't
  // glide: they're in their new places already.
  const [dragging, setDragging] = useState(false)
  const settle = () => requestAnimationFrame(() => setDragging(false))
  return (
    <Sortable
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
      onDragCancel={settle}
    >
      <SortableContent
        render={<ul className="mt-6 grid gap-4 sm:grid-cols-2" />}
      >
        {/* Cards fade in, and glide to their places as others come and go. */}
        <AnimatePresence mode="popLayout">
          {events.map((event) => (
            <CardItem
              key={event.id}
              id={event.id}
              reveal={reveal}
              layout={!dragging}
            >
              <SortableItem
                value={event.id}
                render={<div className="h-[100%]" />}
              >
                <EventCard
                  event={event}
                  now={now}
                  className="h-[100%]"
                  onEdit={() => onEdit(event)}
                  onDelete={() => deleteEvent(event)}
                  handle={
                    sortable && (
                      <SortableItemHandle
                        aria-label={`Move ${event.title}`}
                        className="rounded-md p-1.5 text-white/80 opacity-0 transition group-hover/card:opacity-100 hover:bg-white/15 hover:text-white focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:outline-none pointer-coarse:opacity-100"
                      >
                        <GripVerticalIcon className="size-4" />
                      </SortableItemHandle>
                    )
                  }
                />
              </SortableItem>
            </CardItem>
          ))}
        </AnimatePresence>
      </SortableContent>
      {/* The card in hand, following the pointer, above the list. */}
      <SortableOverlay>
        {({ value }) => {
          const event = events.find((e) => e.id === value)
          return (
            event && (
              <EventCard
                event={event}
                now={now}
                className="h-[100%] shadow-xl"
              />
            )
          )
        }}
      </SortableOverlay>
    </Sortable>
  )
}
