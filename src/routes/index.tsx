import { createFileRoute } from "@tanstack/react-router"
import { PlusIcon, SparklesIcon } from "lucide-react"
import { useMemo, useState } from "react"

import { SiteShell } from "@/components/site-shell"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { EventCard } from "@/components/yonks/event-card"
import { EventDialog } from "@/components/yonks/event-dialog"
import { Suggestions } from "@/components/yonks/suggestions"
import { SUGGESTIONS, type Suggestion, toDraft } from "@/data/suggestions"
import { useEvents } from "@/hooks/use-events"
import { useNow } from "@/hooks/use-now"
import { type YonkEvent, sortEvents } from "@/lib/events"
import { addEvent, removeEvent, updateEvent } from "@/lib/store"

export const Route = createFileRoute("/")({
  component: Home,
})

/** Units that move within a minute tick every second; the rest every minute. */
const FAST_UNITS = new Set(["minutes", "hours", "combined"])

function addSuggestion(suggestion: Suggestion) {
  addEvent(toDraft(suggestion, new Date()))
}

function Home() {
  const events = useEvents()
  const fast = events?.some((e) => FAST_UNITS.has(e.unit)) ?? false
  const now = useNow(fast ? 1000 : 60_000)

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<YonkEvent | undefined>()
  const [suggestionsOpen, setSuggestionsOpen] = useState(false)

  const sorted = useMemo(
    () => (events ? sortEvents(events, now) : null),
    [events, now]
  )
  const added = useMemo(
    () =>
      new Set(
        (events ?? []).flatMap((e) => (e.suggestion ? [e.suggestion] : []))
      ),
    [events]
  )

  function openNew() {
    setEditing(undefined)
    setDialogOpen(true)
  }

  return (
    <SiteShell>
      <main className="mx-auto max-w-5xl px-6 py-10 sm:py-14">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
              Since and until.
            </h1>
            <p className="mt-2 max-w-md text-muted-foreground">
              Count the days to what’s coming and since what’s been. Kept in
              this browser, and nowhere else.
            </p>
          </div>
          {sorted && sorted.length > 0 && (
            <div className="flex gap-2">
              {SUGGESTIONS.some((s) => !added.has(s.id)) && (
                <Popover
                  open={suggestionsOpen}
                  onOpenChange={setSuggestionsOpen}
                >
                  <PopoverTrigger render={<Button variant="outline" />}>
                    <SparklesIcon />
                    Suggestions
                  </PopoverTrigger>
                  <PopoverContent
                    align="end"
                    className="max-h-[min(36rem,calc(100svh-8rem))] w-[min(40rem,calc(100vw-2rem))] overflow-y-auto"
                  >
                    <Suggestions
                      added={added}
                      now={now}
                      onAdd={addSuggestion}
                    />
                  </PopoverContent>
                </Popover>
              )}
              <Button onClick={openNew}>
                <PlusIcon />
                New event
              </Button>
            </div>
          )}
        </div>

        {/* Nothing until storage has been read, so the empty state never flashes. */}
        {sorted && sorted.length === 0 && (
          <Card className="mt-10">
            <CardHeader>
              <CardTitle>Nothing counted yet</CardTitle>
              <CardDescription>
                Start from a suggestion, or add your own.
              </CardDescription>
              <CardAction>
                <Button onClick={openNew}>
                  <PlusIcon />
                  New
                </Button>
              </CardAction>
            </CardHeader>
            <CardContent>
              <Suggestions
                added={added}
                now={now}
                onAdd={addSuggestion}
                className="lg:grid-cols-3"
              />
            </CardContent>
          </Card>
        )}

        {sorted && sorted.length > 0 && (
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {sorted.map((event) => (
              <li key={event.id}>
                <EventCard
                  event={event}
                  now={now}
                  className="h-full"
                  onEdit={() => {
                    setEditing(event)
                    setDialogOpen(true)
                  }}
                  onDelete={() => removeEvent(event.id)}
                />
              </li>
            ))}
          </ul>
        )}
      </main>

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
