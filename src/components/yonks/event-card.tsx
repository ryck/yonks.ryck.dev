import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CalendarIcon,
  EllipsisIcon,
  PencilIcon,
  PlusIcon,
  StickyNoteIcon,
  Trash2Icon,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { gradient } from "@/lib/colors"
import { countSize } from "@/lib/count-size"
import { count } from "@/lib/duration"
import type { EventDraft } from "@/lib/events"
import { cn } from "@/lib/utils"

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  weekday: "short",
  day: "numeric",
  month: "short",
  year: "numeric",
})
const timeFormat = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
})

export function formatDate(date: Date): string {
  const midnight = date.getHours() === 0 && date.getMinutes() === 0
  return midnight
    ? dateFormat.format(date)
    : `${dateFormat.format(date)}, ${timeFormat.format(date)}`
}

/** `← since` for the past, `until →` for the future. */
function DirectionBadge({ direction }: { direction: "since" | "until" }) {
  return (
    <Badge className="bg-white/20 font-mono tracking-wide text-white uppercase">
      {direction === "since" ? (
        <>
          <ArrowLeftIcon aria-hidden data-icon="inline-start" />
          since
        </>
      ) : (
        <>
          until
          <ArrowRightIcon aria-hidden data-icon="inline-end" />
        </>
      )}
    </Badge>
  )
}

/**
 * An event: a big emoji, then the count with its since/until badge over the
 * title. The date and notes live in the menu. With `onAdd` the whole card is a
 * button instead, as the suggestions use it.
 */
export function EventCard({
  event,
  now,
  onEdit,
  onDelete,
  onAdd,
  className,
}: {
  event: EventDraft
  now: Date
  onEdit?: () => void
  onDelete?: () => void
  onAdd?: () => void
  className?: string
}) {
  const date = new Date(event.date)
  const valid = !Number.isNaN(date.getTime())
  const c = valid ? count(date, now, event.unit) : null
  const title = event.title || "Untitled"

  const body = (
    <>
      {/* A soft sheen, so the gradient reads as a surface rather than flat paint. */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-16 -right-16 size-48 rounded-full bg-white/10 blur-2xl"
      />
      {/* The emoji with the since/until badge under it, which keeps the count
          and the title to two lines. */}
      <div className="relative flex shrink-0 flex-col items-center gap-2">
        <span aria-hidden className="text-5xl leading-none">
          {event.emoji}
        </span>
        {c && <DirectionBadge direction={c.direction} />}
      </div>
      <div className="relative min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          {c ? (
            <p
              aria-label={c.value}
              className={cn(
                "flex flex-wrap items-baseline gap-x-[0.3em] leading-tight font-semibold tracking-tight tabular-nums",
                countSize(c.parts)
              )}
            >
              {c.parts.map((p) => (
                <span key={p.unit} className="whitespace-nowrap">
                  {p.n}
                  {/* Units in proportion to the figure, whatever its size. */}
                  <span className="ml-[0.2em] text-[0.6em] font-medium text-white/85">
                    {p.unit}
                  </span>
                </span>
              ))}
            </p>
          ) : (
            <p className="text-lg font-semibold text-white/85">Pick a date</p>
          )}
        </div>
        <h3 className="mt-1 truncate text-sm font-medium text-white/85">
          {title}
        </h3>
      </div>
    </>
  )

  const surface = cn(
    "relative flex items-center gap-4 overflow-hidden rounded-2xl p-4 text-left text-white shadow-sm ring-1 ring-black/5",
    className
  )
  const style = { backgroundImage: gradient(event.color) }

  if (onAdd) {
    return (
      <button
        type="button"
        onClick={onAdd}
        style={style}
        className={cn(
          surface,
          "group w-full transition-transform hover:-translate-y-0.5 focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none"
        )}
      >
        {body}
        <PlusIcon
          aria-hidden
          className="relative size-5 shrink-0 text-white/70 transition-colors group-hover:text-white"
        />
        <span className="sr-only">Add</span>
      </button>
    )
  }

  return (
    <article className={surface} style={style}>
      {body}
      {(onEdit || onDelete) && (
        <DropdownMenu>
          <DropdownMenuTrigger
            aria-label={`Options for ${title}`}
            className="relative shrink-0 self-start rounded-md p-1.5 text-white/80 transition-colors hover:bg-white/15 hover:text-white focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:outline-none"
          >
            <EllipsisIcon className="size-4" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-auto max-w-72">
            {onEdit && (
              <DropdownMenuItem onClick={onEdit}>
                <PencilIcon />
                Edit
              </DropdownMenuItem>
            )}
            {onDelete && (
              <DropdownMenuItem variant="destructive" onClick={onDelete}>
                <Trash2Icon />
                Delete
              </DropdownMenuItem>
            )}
            <DropdownMenuSeparator />
            {event.notes && (
              <DropdownMenuItem disabled className="items-start">
                <StickyNoteIcon className="mt-0.5" />
                <span className="line-clamp-4 whitespace-pre-line">
                  {event.notes}
                </span>
              </DropdownMenuItem>
            )}
            {valid && (
              <DropdownMenuItem disabled>
                <CalendarIcon />
                {formatDate(date)}
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </article>
  )
}
