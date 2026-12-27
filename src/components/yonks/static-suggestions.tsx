import { Skeleton } from "@/components/ui/skeleton"
import { SUGGESTIONS } from "@/data/suggestions"

/**
 * The suggestions as the prerendered HTML has them, before storage has been
 * read: card-shaped placeholders in source order with the names, so crawlers
 * and the first paint have something. No counts, no order by date and no
 * dates that move with the year: the build can't know the time it's read at.
 * Only dates that never move go in, for microformats.
 */
export function StaticSuggestions() {
  return (
    <ul className="grid gap-3 sm:grid-cols-2" aria-busy>
      {SUGGESTIONS.map((s) => (
        <li
          key={s.id}
          className="h-event flex items-center gap-4 rounded-2xl bg-muted p-4"
        >
          <span aria-hidden className="w-14 text-center text-5xl leading-none">
            {s.emoji}
          </span>
          <div className="grid min-w-0 flex-1 gap-1">
            <Skeleton className="h-9 w-32 bg-foreground/10" />
            <h2 className="p-name truncate text-lg font-medium text-muted-foreground">
              {s.title}
            </h2>
            {s.date.fixed && (
              <time className="dt-start sr-only" dateTime={s.date.fixed}>
                {s.date.fixed.slice(0, 10)}
              </time>
            )}
          </div>
        </li>
      ))}
    </ul>
  )
}
