import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CalendarIcon,
  CalendarPlusIcon,
  EllipsisIcon,
  LinkIcon,
  PencilIcon,
  PlusIcon,
  StickyNoteIcon,
  Trash2Icon,
} from "lucide-react"

import { AnimatePresence, motion } from "motion/react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { gradient } from "@/lib/colors"
import { count } from "@/lib/duration"
import type { EventDraft } from "@/lib/events"
import { download } from "@/lib/download"
import { icsFileName, toIcs } from "@/lib/ics"
import { shareUrl } from "@/lib/share"
import { cn } from "@/lib/utils"

import { usePointerGlow } from "./pointer-glow"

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

/** Saves the event as an .ics file, for a calendar app. */
function addToCalendar(event: EventDraft & { id?: string }) {
  if (!event.id) return
  download(
    icsFileName(event.title),
    toIcs({ ...event, id: event.id }),
    "text/calendar"
  )
}

/** Copies a link that offers the event to whoever opens it. */
async function copyShareLink(event: EventDraft) {
  try {
    await navigator.clipboard.writeText(shareUrl(event))
    toast.success("Share link copied.")
  } catch {
    toast.error("Couldn’t copy the link.")
  }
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
  /** A stored event has an id: Add to calendar needs one. */
  event: EventDraft & { id?: string }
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
      {/* Two rows: the emoji beside the count, and the since/until badge
          beside the title, so the badge lines up with the title. */}
      <div className="relative grid min-w-0 flex-1 grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-1">
        <span aria-hidden className="justify-self-center text-5xl leading-none">
          {event.emoji}
        </span>
        {c ? (
          <p
            // One size for every count, so cards look alike and nothing
            // shifts as a count grows or the unit changes.
            className="flex flex-wrap items-baseline gap-x-[0.3em] text-3xl leading-tight font-semibold tracking-tight tabular-nums"
          >
            {c.parts.map((p) => (
              <span key={p.unit} className="whitespace-nowrap">
                {/* A figure that changes slides up to its new value. */}
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={p.n}
                    className="inline-block"
                    initial={{ y: "0.4em", opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: "-0.4em", opacity: 0 }}
                    transition={{ duration: 0.15 }}
                  >
                    {p.n}
                  </motion.span>
                </AnimatePresence>{" "}
                {/* Units in proportion to the figure, whatever its size. */}
                <span className="text-[0.6em] font-medium text-white/85">
                  {p.unit}
                </span>
              </span>
            ))}
          </p>
        ) : (
          <p className="text-lg font-semibold text-white/85">Pick a date</p>
        )}
        <span className="justify-self-center">
          {c && <DirectionBadge direction={c.direction} />}
        </span>
        <h3 className="p-name truncate text-lg font-medium text-white/85">
          {title}
        </h3>
        {/* For microformats (h-event) and screen readers: the date, and the
            notes, which otherwise show only in the menu. */}
        {valid && (
          <time className="dt-start sr-only" dateTime={date.toISOString()}>
            {formatDate(date)}
          </time>
        )}
        {event.notes && (
          <span className="p-description sr-only">{event.notes}</span>
        )}
      </div>
    </>
  )

  const surface = cn(
    "h-event relative flex items-center gap-4 overflow-hidden rounded-2xl p-4 text-left text-white shadow-sm ring-1 ring-black/5",
    className
  )
  const style = { backgroundImage: gradient(event.color) }
  const glow = usePointerGlow()

  if (onAdd) {
    return (
      <motion.button
        type="button"
        onClick={onAdd}
        style={style}
        {...glow.handlers}
        className={cn(
          surface,
          "group w-full focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none"
        )}
      >
        {glow.layer}
        {body}
        <PlusIcon
          aria-hidden
          className="relative size-5 shrink-0 text-white/70 transition-colors group-hover:text-white"
        />
        <span className="sr-only">Add</span>
      </motion.button>
    )
  }

  return (
    <article className={surface} style={style} {...glow.handlers}>
      {glow.layer}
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
            {event.id && c?.direction === "until" && (
              <DropdownMenuItem onClick={() => addToCalendar(event)}>
                <CalendarPlusIcon />
                Add to calendar
              </DropdownMenuItem>
            )}
            <DropdownMenuItem onClick={() => copyShareLink(event)}>
              <LinkIcon />
              Copy share link
            </DropdownMenuItem>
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
