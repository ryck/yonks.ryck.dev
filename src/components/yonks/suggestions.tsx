import { PlusIcon } from "lucide-react"

import { SUGGESTIONS, type Suggestion } from "@/data/suggestions"
import { gradient } from "@/lib/colors"
import { count } from "@/lib/duration"

/** One-tap events, minus the ones already added. */
export function Suggestions({
  added,
  now,
  onAdd,
}: {
  added: Set<string>
  now: Date
  onAdd: (suggestion: Suggestion) => void
}) {
  const available = SUGGESTIONS.filter((s) => !added.has(s.id))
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
          <ul className="flex flex-wrap gap-2">
            {items.map((s) => {
              const date = s.date(now)
              // A short hint, so a combined count stays one figure here.
              const unit =
                s.unit !== "combined" ? s.unit : date > now ? "days" : "years"
              const c = count(date, now, unit)
              return (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => onAdd(s)}
                    className="group flex items-center gap-2 rounded-full border border-border bg-card py-1.5 pr-3 pl-1.5 text-sm transition-colors hover:border-foreground/20 hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
                  >
                    <span
                      aria-hidden
                      className="grid size-7 place-items-center rounded-full text-base"
                      style={{ backgroundImage: gradient(s.color) }}
                    >
                      {s.emoji}
                    </span>
                    <span className="font-medium">{s.title}</span>
                    <span className="hidden font-mono text-xs text-muted-foreground sm:inline">
                      {c.direction === "until"
                        ? `in ${c.value} ${c.label}`
                        : `${c.value} ${c.label} ago`}
                    </span>
                    <PlusIcon
                      aria-hidden
                      className="size-3.5 text-muted-foreground transition-colors group-hover:text-foreground"
                    />
                    <span className="sr-only">Add</span>
                  </button>
                </li>
              )
            })}
          </ul>
        </section>
      ))}
    </div>
  )
}
