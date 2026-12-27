import { AnimatePresence, motion } from "motion/react"

import { SUGGESTIONS, type Suggestion, toDraft } from "@/data/suggestions"
import { cn } from "@/lib/utils"

import { useCardReveal } from "./card-motion"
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
  // One stagger across both groups, in the order they read.
  const reveal = useCardReveal(available.map((s) => s.id))
  if (available.length === 0) return null

  const groups = (["Upcoming", "Since"] as const)
    .map((group) => ({
      group,
      items: available.filter((s) => s.group === group),
    }))
    .filter((g) => g.items.length > 0)

  return (
    <div className="grid gap-6">
      {groups.map(({ group, items }) => (
        <section key={group} aria-label={group}>
          <h3 className="mb-3 font-mono text-xs tracking-wide text-muted-foreground uppercase">
            {group}
          </h3>
          <ul className={cn("grid gap-3 sm:grid-cols-2", className)}>
            <AnimatePresence mode="popLayout">
              {items.map((s) => (
                <motion.li key={s.id} layout {...reveal(s.id)}>
                  <EventCard
                    event={toDraft(s, now)}
                    now={now}
                    onAdd={() => onAdd(s)}
                    className="h-full"
                  />
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        </section>
      ))}
    </div>
  )
}
