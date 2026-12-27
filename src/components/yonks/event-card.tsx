import {
  ArrowLeftIcon,
  ArrowRightIcon,
  EllipsisIcon,
  PencilIcon,
  Trash2Icon,
} from "lucide-react"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { gradient } from "@/lib/colors"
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

function formatDate(date: Date): string {
  const midnight = date.getHours() === 0 && date.getMinutes() === 0
  return midnight
    ? dateFormat.format(date)
    : `${dateFormat.format(date)}, ${timeFormat.format(date)}`
}

/** `← since` for the past, `until →` for the future. */
export function DirectionTag({ direction }: { direction: "since" | "until" }) {
  return (
    <span className="inline-flex items-center gap-1 font-mono text-xs tracking-wide text-white/80 uppercase">
      {direction === "since" ? (
        <>
          <ArrowLeftIcon aria-hidden className="size-3.5" />
          since
        </>
      ) : (
        <>
          until
          <ArrowRightIcon aria-hidden className="size-3.5" />
        </>
      )}
    </span>
  )
}

export function EventCard({
  event,
  now,
  onEdit,
  onDelete,
  className,
}: {
  event: EventDraft
  now: Date
  onEdit?: () => void
  onDelete?: () => void
  className?: string
}) {
  const date = new Date(event.date)
  const valid = !Number.isNaN(date.getTime())
  const c = valid ? count(date, now, event.unit) : null
  const combined = event.unit === "combined"

  return (
    <article
      className={cn(
        "relative flex flex-col gap-3 overflow-hidden rounded-2xl p-5 text-white shadow-sm ring-1 ring-black/5",
        className
      )}
      style={{ backgroundImage: gradient(event.color) }}
    >
      {/* A soft sheen, so the gradient reads as a surface rather than flat paint. */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-16 -right-16 size-48 rounded-full bg-white/10 blur-2xl"
      />

      <div className="relative flex items-start gap-3">
        <span aria-hidden className="text-4xl leading-none">
          {event.emoji}
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-lg leading-tight font-semibold">
            {event.title || "Untitled"}
          </h3>
          <p className="mt-0.5 text-xs text-white/75">
            {valid ? formatDate(date) : "Pick a date"}
          </p>
        </div>
        {(onEdit || onDelete) && (
          <DropdownMenu>
            <DropdownMenuTrigger
              aria-label={`Options for ${event.title}`}
              className="-mt-1 -mr-2 rounded-md p-1.5 text-white/80 transition-colors hover:bg-white/15 hover:text-white focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:outline-none"
            >
              <EllipsisIcon className="size-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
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
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>

      {c && (
        <div className="relative flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
          <p
            className={cn(
              "font-semibold tracking-tight tabular-nums",
              combined ? "text-xl leading-snug" : "text-5xl leading-none"
            )}
          >
            {c.value}
            {c.label && (
              <span className="ml-2 text-base font-medium text-white/85">
                {c.label}
              </span>
            )}
          </p>
          <DirectionTag direction={c.direction} />
        </div>
      )}

      {event.notes && (
        <p className="relative line-clamp-3 text-sm whitespace-pre-line text-white/85">
          {event.notes}
        </p>
      )}
    </article>
  )
}
