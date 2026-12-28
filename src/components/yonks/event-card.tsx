import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CalendarIcon,
  CalendarPlusIcon,
  EllipsisIcon,
  LinkIcon,
  MilestoneIcon,
  PencilIcon,
  PartyPopperIcon,
  PlusIcon,
  RepeatIcon,
  StickyNoteIcon,
  Trash2Icon,
} from "lucide-react"

import { startOfDay } from "date-fns"
import { AnimatePresence, motion } from "motion/react"
import { Fragment, type ReactNode } from "react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import {
  Popover,
  PopoverContent,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { gradient } from "@/lib/colors"
import { type Count, count } from "@/lib/duration"
import { type EventDraft, UNITS, occurrence, ordinal } from "@/lib/events"
import { milestoneLabel, milestones } from "@/lib/milestones"
import { download } from "@/lib/download"
import { icsFileName, toIcs } from "@/lib/ics"
import { type DateFormats, useDateFormats } from "@/lib/locale"
import { shareUrl } from "@/lib/share"
import { cn } from "cn"

import { usePointerGlow } from "./pointer-glow"

/** A date, and its time unless it's midnight, as the browser writes them. */
export function formatDate(date: Date, formats: DateFormats): string {
  const midnight = date.getTime() === startOfDay(date).getTime()
  return midnight
    ? formats.date.format(date)
    : `${formats.date.format(date)}, ${formats.time.format(date)}`
}

/** `← since` for the past, `until →` for the future, and a yearly event's day. */
function DirectionBadge({
  direction,
}: {
  direction: "since" | "until" | "today"
}) {
  return (
    <Badge className="bg-white/20 font-mono tracking-wide text-white uppercase">
      {direction === "today" ? (
        <>
          <PartyPopperIcon aria-hidden data-icon="inline-start" />
          today
        </>
      ) : direction === "since" ? (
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

/** One size for every count, so cards look alike and nothing shifts as a
    count grows or the unit changes: a step smaller on a narrow card (by
    container query, so a phone's single column and a tablet's two agree). */
const COUNT_CLASS =
  "flex flex-wrap items-baseline gap-x-[0.3em] text-2xl leading-tight font-semibold tracking-tight tabular-nums @xs:text-3xl"

/** A count as the card shows it: "1,486,080 minutes", "2 years 3 months 5 days". */
function spell(c: Count): string {
  return c.parts.map((p) => `${p.n} ${p.unit}`).join(" ")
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
  heading: Heading = "h2",
  handle,
  className,
}: {
  /** A stored event has an id: Add to calendar needs one. */
  event: EventDraft & { id?: string }
  now: Date
  onEdit?: () => void
  onDelete?: () => void
  onAdd?: () => void
  /** The title's level: h2 in a page's list, h3 under a group's heading. */
  heading?: "h2" | "h3"
  /** A grip to drag the card by, under its menu. */
  handle?: ReactNode
  className?: string
}) {
  // The first date, and the one counted to: for a yearly event, the next
  // time it comes round.
  const formats = useDateFormats()
  const first = new Date(event.date)
  const when = occurrence(event, now)
  const date = when.date
  const valid = !Number.isNaN(date.getTime())
  const c = valid ? count(date, now, event.unit, formats.number) : null
  const title = event.title || "Untitled"
  // "Mum's birthday · 70th"; not for a suggestion's yearly holiday.
  const nth =
    event.repeat === "yearly" && when.nth > 0 && !event.suggestion
      ? ordinal(when.nth)
      : null
  // A yearly event that started in the past: how long since the first time.
  const sinceFirst =
    event.repeat === "yearly" && valid && first < now
      ? count(first, now, "combined", formats.number).parts
      : null

  // Saved events (those with a menu) explain their count in other units.
  const saved = Boolean(onEdit || onDelete)
  // The same span in each other unit, leaving out any that comes to 0.
  const others =
    saved && c
      ? UNITS.filter((u) => u !== event.unit)
          .map((u) => ({
            unit: u,
            parts: count(date, now, u, formats.number).parts,
          }))
          .filter(({ parts }) => parts.some((p) => p.n !== "0"))
      : []
  // The next round numbers, from the first date for a yearly event.
  const marks = saved && valid && !when.today ? milestones(first, now) : []
  const figure = c && (
    <>
      {c.parts.map((p, i) => (
        // A real space between parts, not just the gap, so the text reads
        // "2 years 3 months" to screen readers and to copy and paste.
        <Fragment key={p.unit}>
          {i > 0 && " "}
          {/* Figure and unit together; if even that won't fit, the unit
              drops under the figure rather than running off the card. */}
          <span className="inline-flex flex-wrap items-baseline gap-x-[0.3em]">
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
        </Fragment>
      ))}
    </>
  )

  const body = (
    <>
      {/* A soft sheen, so the gradient reads as a surface rather than flat paint. */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-16 -right-16 size-48 rounded-full bg-white/10 blur-2xl"
      />
      {/* Two rows: the emoji beside the count, and the since/until badge
          beside the title, so the badge lines up with the title. */}
      <div className="@container relative grid min-w-0 flex-1 grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-1">
        <span aria-hidden className="justify-self-center text-5xl leading-none">
          {event.emoji}
        </span>
        {c && when.today ? (
          <p className={COUNT_CLASS}>Today</p>
        ) : c &&
          saved &&
          (others.length > 0 || sinceFirst || marks.length > 0) ? (
          // A saved event's count opens the same span in every other unit:
          // on hover, or a click or tap where there's no hover.
          <Popover>
            <PopoverTrigger
              openOnHover
              delay={200}
              render={
                <button
                  type="button"
                  // Starts with the visible text, as labels should.
                  aria-label={`${spell(c)}: in other units`}
                  className={cn(
                    COUNT_CLASS,
                    "cursor-help justify-self-start rounded-md text-left focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:outline-none"
                  )}
                />
              }
            >
              {figure}
            </PopoverTrigger>
            <PopoverContent align="start" className="w-auto min-w-56 gap-1.5">
              <PopoverHeader className="flex-row items-start justify-between gap-4">
                <PopoverTitle className="text-xs">
                  {c.direction === "since" ? "Since" : "Until"} {title}
                </PopoverTitle>
                {/* In the action corner, as on a card. */}
                <span aria-hidden className="text-xl leading-none">
                  {event.emoji}
                </span>
              </PopoverHeader>
              {sinceFirst && (
                // Like the counts below, with what it is where a milestone
                // has its date.
                <p className="flex flex-wrap items-baseline justify-between gap-x-4 tabular-nums">
                  <span className="flex flex-wrap gap-x-1.5">
                    {sinceFirst.map((p) => (
                      <span key={p.unit} className="whitespace-nowrap">
                        <span className="font-semibold">{p.n}</span>{" "}
                        <span className="text-muted-foreground">{p.unit}</span>
                      </span>
                    ))}
                  </span>{" "}
                  <span className="text-right font-mono text-xs whitespace-nowrap text-muted-foreground">
                    since the first
                  </span>
                </p>
              )}
              <ul className="grid gap-1 tabular-nums">
                {others.map(({ unit, parts }) => (
                  <li key={unit} className="flex flex-wrap gap-x-1.5">
                    {parts.map((p) => (
                      <span key={p.unit} className="whitespace-nowrap">
                        <span className="font-semibold">{p.n}</span>{" "}
                        <span className="text-muted-foreground">{p.unit}</span>
                      </span>
                    ))}
                  </li>
                ))}
              </ul>
              {marks.length > 0 && (
                <>
                  <Separator className="my-1" />
                  <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <MilestoneIcon aria-hidden className="size-3.5" />
                    Milestones
                  </p>
                  {/* Two columns, so every milestone and every date line up. */}
                  <ul className="grid grid-cols-[max-content_max-content] gap-x-4 gap-y-1 tabular-nums">
                    {marks.map((m) => (
                      <li
                        key={`${m.unit}-${m.n}`}
                        className="col-span-2 grid grid-cols-subgrid items-baseline"
                      >
                        <span className="whitespace-nowrap">
                          <span className="font-semibold">
                            {milestoneLabel(m, formats.number).n}
                          </span>{" "}
                          <span className="text-muted-foreground">
                            {milestoneLabel(m, formats.number).unit}
                            {m.toGo && " to go"}
                          </span>
                        </span>
                        <span className="text-right font-mono text-xs whitespace-nowrap text-muted-foreground">
                          {formatDate(m.at, formats)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </PopoverContent>
          </Popover>
        ) : c ? (
          <p className={COUNT_CLASS}>{figure}</p>
        ) : (
          <p className="text-lg font-semibold text-white/85">Pick a date</p>
        )}
        <span className="justify-self-center">
          {c && (
            <DirectionBadge direction={when.today ? "today" : c.direction} />
          )}
        </span>
        {/* Two lines of title before it's cut; the ordinal stays outside the
            cut, so a long yearly title keeps its "· 70th". */}
        <Heading className="flex min-w-0 items-baseline-last gap-x-1.5 text-lg leading-snug font-medium text-white/85">
          <span className="p-name line-clamp-2 min-w-0 break-words">
            {title}
          </span>
          {/* A real space, for screen readers and copying: flex drops it
              from the layout, where the gap spaces them. */}
          {nth && " "}
          {nth && (
            <span className="shrink-0 whitespace-nowrap text-white/65">
              · {nth}
            </span>
          )}
        </Heading>
        {/* For microformats (h-event) and screen readers: the date, and the
            notes, which otherwise show only in the menu. */}
        {valid && (
          <time className="dt-start sr-only" dateTime={date.toISOString()}>
            {formatDate(date, formats)}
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
    <article
      className={cn(surface, "group/card")}
      style={style}
      {...glow.handlers}
    >
      {glow.layer}
      {body}
      {/* The menu in the corner; the grip, if any, at the foot below it. */}
      <div className="relative flex shrink-0 flex-col items-center justify-between self-stretch">
        {(onEdit || onDelete) && (
          <DropdownMenu>
            <DropdownMenuTrigger
              aria-label={`Options for ${title}`}
              className="rounded-md p-1.5 text-white/80 transition-colors hover:bg-white/15 hover:text-white focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:outline-none"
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
              {event.id && (c?.direction === "until" || event.repeat) && (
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
              {valid &&
                (event.repeat === "yearly" ? (
                  <DropdownMenuItem disabled>
                    <RepeatIcon />
                    Yearly · {formats.short.format(first)}
                  </DropdownMenuItem>
                ) : (
                  <DropdownMenuItem disabled>
                    <CalendarIcon />
                    {formatDate(date, formats)}
                  </DropdownMenuItem>
                ))}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
        {handle}
      </div>
    </article>
  )
}
