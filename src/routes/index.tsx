import { Link, createFileRoute } from "@tanstack/react-router"
import { PlusIcon, SparklesIcon, UploadIcon } from "lucide-react"
import { AnimatePresence } from "motion/react"
import { useMemo, useState } from "react"

import { SiteShell } from "@/components/site-shell"
import { Button, buttonVariants } from "@/components/ui/button"
import { BackupMenu, useImport } from "@/components/yonks/backup-menu"
import { EventCard } from "@/components/yonks/event-card"
import { CardItem, useCardReveal } from "@/components/yonks/card-motion"
import { EventDialog } from "@/components/yonks/event-dialog"
import { SuggestionsCard } from "@/components/yonks/suggestions-card"
import { useEvents } from "@/hooks/use-events"
import { clearHash, useHash } from "@/hooks/use-hash"
import { useNow } from "@/hooks/use-now"
import { type YonkEvent, sortEvents } from "@/lib/events"
import { SITE_DESCRIPTION, SITE_TITLE, jsonLd, seo } from "@/lib/seo"
import { decodeShare } from "@/lib/share"
import { site } from "@/lib/site"
import { addEvent, removeEvent, updateEvent } from "@/lib/store"
import { cn } from "@/lib/utils"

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

/** Units that move within a minute tick every second; the rest every minute. */
const FAST_UNITS = new Set(["minutes", "hours", "combined"])

function Home() {
  const events = useEvents()
  const fast = events?.some((e) => FAST_UNITS.has(e.unit)) ?? false
  const now = useNow(fast ? 1000 : 60_000)

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<YonkEvent | undefined>()
  const picker = useImport()
  const hash = useHash()
  const shared = useMemo(() => decodeShare(hash), [hash])

  const sorted = useMemo(
    () => (events ? sortEvents(events, now) : null),
    [events, now]
  )

  const firstVisit = !sorted || sorted.length === 0
  const beforeRead = sorted ? undefined : "[[data-has-events]_&]:hidden"

  function openNew() {
    setEditing(undefined)
    setDialogOpen(true)
  }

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
          <div className="flex justify-end gap-2">
            <Link
              to="/suggestions"
              // Through cn(), as the Button component does: the outline
              // variant's border colour only wins once tailwind-merge drops the
              // base class's border-transparent.
              className={cn(buttonVariants({ variant: "outline" }))}
            >
              <SparklesIcon />
              Suggestions
            </Link>
            <BackupMenu />
            <Button onClick={openNew}>
              <PlusIcon />
              New
            </Button>
          </div>
        )}

        {firstVisit && (
          <SuggestionsCard
            className={cn("mt-10", beforeRead)}
            title="Nothing counted yet"
            description="Start from a suggestion, or add your own."
            action={
              <div className="flex gap-2">
                {picker.input}
                <Button variant="outline" onClick={picker.open}>
                  <UploadIcon />
                  Import
                </Button>
                <Button onClick={openNew}>
                  <PlusIcon />
                  New
                </Button>
              </div>
            }
          />
        )}

        {sorted && sorted.length > 0 && (
          <EventList
            events={sorted}
            now={now}
            onEdit={(event) => {
              setEditing(event)
              setDialogOpen(true)
            }}
          />
        )}
      </main>

      {/* A share link (#add=…) offers its event, until added or dismissed. */}
      <EventDialog
        open={shared !== null}
        onOpenChange={(open) => {
          if (!open) clearHash()
        }}
        template={shared ?? undefined}
        onSave={(draft) => {
          addEvent(draft)
          clearHash()
        }}
      />
      <EventDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        initial={editing}
        onSave={(draft) =>
          editing ? updateEvent(editing.id, draft) : addEvent(draft)
        }
      />
    </SiteShell>
  )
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
              onDelete={() => removeEvent(event.id)}
            />
          </CardItem>
        ))}
      </AnimatePresence>
    </ul>
  )
}
