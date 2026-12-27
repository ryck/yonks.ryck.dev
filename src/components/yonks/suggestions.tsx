import { AnimatePresence } from "motion/react"

import { SUGGESTIONS, type Suggestion, toDraft } from "@/data/suggestions"
import { cn } from "cn"

import { CardItem, useCardReveal } from "./card-motion"
import { EventCard } from "./event-card"

/** One-tap events, as event cards, minus the ones already added. */
export function Suggestions({
  added,
  now,
  onAdd,
  className,
}: {
  added: Set<string>
  now: Date
  onAdd: (suggestion: Suggestion) => void
  /** The grid of each group. */
  className?: string
}) {
  const available = SUGGESTIONS.filter((s) => !added.has(s.id))
  const reveal = useCardReveal(available.map((s) => s.id))
  if (available.length === 0) return null

  // Grouped by whether the date is still to come, and sorted as the events
  // are: what comes soonest first, then what happened most recently.
  const dated = available.map((s) => ({ s, at: s.date(now).getTime() }))
  const t = now.getTime()
  const groups = [
    {
      group: "Upcoming",
      items: dated
        .filter((d) => d.at > t)
        .toSorted((a, b) => a.at - b.at)
        .map((d) => d.s),
    },
    {
      group: "Since",
      items: dated
        .filter((d) => d.at <= t)
        .toSorted((a, b) => b.at - a.at)
        .map((d) => d.s),
    },
  ].filter((g) => g.items.length > 0)

  return (
    <div className="grid gap-6">
      {groups.map(({ group, items }) => (
        <section key={group} aria-label={group}>
          <h2 className="mb-3 font-mono text-xs tracking-wide text-muted-foreground uppercase">
            {group}
          </h2>
          <ul className={cn("grid gap-3 sm:grid-cols-2", className)}>
            <AnimatePresence mode="popLayout">
              {items.map((s) => (
                <CardItem key={s.id} id={s.id} reveal={reveal}>
                  <EventCard
                    event={toDraft(s, now)}
                    now={now}
                    onAdd={() => onAdd(s)}
                    heading="h3"
                    className="h-[100%]"
                  />
                </CardItem>
              ))}
            </AnimatePresence>
          </ul>
        </section>
      ))}
    </div>
  )
}
