import {
  CalendarIcon,
  CheckIcon,
  ChevronsUpDownIcon,
  ClockIcon,
  PipetteIcon,
} from "lucide-react"
import { lightFormat, set, startOfDay } from "date-fns"
import {
  memo,
  useCallback,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react"

import { EmojiPicker } from "@/components/reui/emoji-picker"
import { Button } from "@/components/ui/button"
import {
  ColorPicker,
  ColorPickerContent,
  ColorPickerTrigger,
} from "@/components/reui/color-picker"
import { Calendar } from "@/components/ui/calendar"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Textarea } from "@/components/ui/textarea"
import {
  TimePicker,
  TimePickerColumns,
  TimePickerConfirm,
  TimePickerContent,
  TimePickerFooter,
  TimePickerNow,
  TimePickerTrigger,
  TimePickerValue,
} from "@/components/reui/time-picker"
import { useNow } from "@/hooks/use-now"
import { useConventions, useDateFormats } from "@/lib/locale"
import {
  COLORS,
  COLOR_KEYS,
  type CustomColor,
  type EventColor,
  gradient,
  isCustomColor,
} from "@/lib/colors"
import {
  type EventDraft,
  UNITS,
  UNIT_LABELS,
  type Unit,
  toLocalIso,
} from "@/lib/events"
import { cn } from "cn"

import { EventCard } from "./event-card"

/** Where the custom picker starts: the sky preset, near enough. */
const DEFAULT_CUSTOM: CustomColor = "#2f6fc4"

/** A local day and an "HH:mm" time, joined into one. */
function combine(day: Date, time: string): Date {
  const [hours = 0, minutes = 0] = time.split(":").map(Number)
  return set(startOfDay(day), { hours, minutes })
}

const BLANK: EventDraft = {
  emoji: "🎉",
  title: "",
  date: "",
  unit: "days",
  color: "sky",
}

export function EventDialog({
  open,
  onOpenChange,
  initial,
  template,
  onSave,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** The event being edited; a new one when absent. */
  initial?: EventDraft
  /** A new event filled in from a share link. */
  template?: EventDraft
  onSave: (draft: EventDraft) => void
}) {
  // The page re-renders as each minute turns, with new callbacks each time. The form gets callbacks that never change, and
  // is memoised, so those ticks stop here: re-rendering it remounts the
  // calendar's month and year dropdowns, which shuts them as they open.
  const latest = useRef({ onSave, onOpenChange })
  useLayoutEffect(() => {
    latest.current = { onSave, onOpenChange }
  })
  const save = useCallback((draft: EventDraft) => {
    latest.current.onSave(draft)
    latest.current.onOpenChange(false)
  }, [])
  const cancel = useCallback(() => latest.current.onOpenChange(false), [])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[calc(100svh-2rem)] overflow-y-auto sm:max-w-md">
        {/* Mounted per opening, so the form starts from `initial` each time. */}
        {open && (
          <EventForm
            initial={initial}
            template={template}
            onSave={save}
            onCancel={cancel}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}

/** The card as it will look, counting live. */
function LivePreview({ event }: { event: EventDraft }) {
  const now = useNow()
  return <EventCard event={event} now={now} />
}

const EventForm = memo(function EventForm({
  initial,
  template,
  onSave,
  onCancel,
}: {
  initial?: EventDraft
  template?: EventDraft
  onSave: (draft: EventDraft) => void
  onCancel: () => void
}) {
  const start = initial ?? template ?? BLANK
  const startDate = start.date ? new Date(start.date) : undefined
  // Fixed for the form; only the preview ticks. Re-rendering the form each
  // second remounted the calendar's month and year dropdowns (shadcn's
  // Calendar defines its parts inline), which shut them as they opened.
  const [now] = useState(() => new Date())
  const ids = useId()
  const locale = useConventions()
  const formats = useDateFormats()

  const [emoji, setEmoji] = useState(start.emoji)
  const [title, setTitle] = useState(start.title)
  const [day, setDay] = useState<Date | undefined>(startDate)
  const [dayOpen, setDayOpen] = useState(false)
  const [time, setTime] = useState(
    startDate ? lightFormat(startDate, "HH:mm") : "00:00"
  )
  const [unit, setUnit] = useState<Unit>(start.unit)
  const [unitOpen, setUnitOpen] = useState(false)
  const [color, setColor] = useState<EventColor>(start.color)
  // Kept apart from `color`, so a custom colour survives a look at a preset.
  const [custom, setCustom] = useState<CustomColor | null>(
    isCustomColor(start.color) ? start.color : null
  )
  const [yearly, setYearly] = useState(start.repeat === "yearly")
  const [notes, setNotes] = useState(start.notes ?? "")
  const [submitted, setSubmitted] = useState(false)

  const draft: EventDraft = {
    emoji,
    title: title.trim(),
    date: day ? toLocalIso(combine(day, time)) : "",
    unit,
    color,
    notes: notes.trim() || undefined,
    ...(yearly && { repeat: "yearly" as const }),
    suggestion: initial?.suggestion,
  }
  const titleMissing = draft.title === ""
  const dayMissing = !day

  function submit(e: React.FormEvent) {
    e.preventDefault()
    setSubmitted(true)
    if (titleMissing || dayMissing) return
    onSave(draft)
  }

  return (
    <form onSubmit={submit} className="grid gap-5" noValidate>
      <DialogHeader>
        <DialogTitle>
          {initial ? "Edit event" : template ? "Add shared event" : "New event"}
        </DialogTitle>
        <DialogDescription>
          A date in the past counts up, one in the future counts down.
        </DialogDescription>
      </DialogHeader>

      {/* The preview, live with every change below. */}
      <LivePreview event={draft} />

      <div className="grid grid-cols-[auto_1fr] gap-3">
        <div className="grid gap-2">
          <Label htmlFor={`${ids}-emoji`}>Icon</Label>
          <EmojiPicker
            id={`${ids}-emoji`}
            // The site's own copy (vite/emojibase-data.ts), not jsDelivr.
            dataUrl={import.meta.env.EMOJIBASE_URL}
            value={emoji}
            onValueChange={(value) => {
              if (value) setEmoji(value)
            }}
            className="size-9 text-xl"
          />
        </div>

        <div className="grid gap-2">
          <Label htmlFor={`${ids}-title`}>Title</Label>
          <Input
            id={`${ids}-title`}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="My birthday"
            autoComplete="off"
            maxLength={80}
            aria-invalid={submitted && titleMissing}
          />
        </div>
      </div>

      <div className="grid grid-cols-[1fr_auto] gap-3">
        <div className="grid gap-2">
          <Label htmlFor={`${ids}-day`}>Date</Label>
          <Popover open={dayOpen} onOpenChange={setDayOpen}>
            <PopoverTrigger
              id={`${ids}-day`}
              render={
                <Button
                  variant="outline"
                  className={cn(
                    "justify-start font-normal",
                    !day && "text-muted-foreground"
                  )}
                  aria-invalid={submitted && dayMissing}
                />
              }
            >
              <CalendarIcon />
              {day ? formats.long.format(day) : "Pick a date"}
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={day}
                defaultMonth={day ?? now}
                captionLayout="dropdown"
                weekStartsOn={locale.weekStartsOn}
                startMonth={new Date(1900, 0)}
                endMonth={new Date(now.getFullYear() + 100, 11)}
                onSelect={(selected) => {
                  setDay(selected)
                  setDayOpen(false)
                }}
              />
            </PopoverContent>
          </Popover>
        </div>
        <div className="grid gap-2">
          <Label htmlFor={`${ids}-time`}>Time</Label>
          {/* Styled like the date beside it: an outline button, icon first. */}
          <TimePicker
            id={`${ids}-time`}
            value={time}
            onValueChange={(value) => setTime(value ?? "00:00")}
            hourCycle={locale.hourCycle}
          >
            <TimePickerTrigger className="justify-start">
              <ClockIcon />
              <TimePickerValue />
            </TimePickerTrigger>
            <TimePickerContent>
              <TimePickerColumns />
              <TimePickerFooter>
                <TimePickerNow />
                <TimePickerConfirm className="ml-auto" />
              </TimePickerFooter>
            </TimePickerContent>
          </TimePicker>
        </div>
      </div>

      {/* Birthdays and anniversaries count to the next one. */}
      <div className="-mt-2 flex items-center gap-2">
        <Switch
          id={`${ids}-yearly`}
          checked={yearly}
          onCheckedChange={setYearly}
        />
        <Label htmlFor={`${ids}-yearly`} className="font-normal">
          Repeats every year
        </Label>
      </div>

      <div className="grid gap-2">
        <Label htmlFor={`${ids}-unit`}>Unit</Label>
        {/* A combobox: shadcn's Popover with a Command list. */}
        <Popover open={unitOpen} onOpenChange={setUnitOpen}>
          <PopoverTrigger
            id={`${ids}-unit`}
            render={
              <Button variant="outline" className="justify-start font-normal" />
            }
          >
            {UNIT_LABELS[unit]}
            <ChevronsUpDownIcon className="ml-auto text-muted-foreground" />
          </PopoverTrigger>
          <PopoverContent align="start" className="w-(--anchor-width) p-0">
            <Command>
              <CommandInput placeholder="Search units…" />
              <CommandList>
                <CommandEmpty>No unit found.</CommandEmpty>
                <CommandGroup>
                  {UNITS.map((u) => (
                    <CommandItem
                      key={u}
                      value={UNIT_LABELS[u]}
                      data-checked={unit === u}
                      onSelect={() => {
                        setUnit(u)
                        setUnitOpen(false)
                      }}
                    >
                      {UNIT_LABELS[u]}
                    </CommandItem>
                  ))}
                </CommandGroup>
              </CommandList>
            </Command>
          </PopoverContent>
        </Popover>
      </div>

      <fieldset className="grid gap-2">
        <legend className="mb-2 text-sm leading-none font-medium">
          Colour
        </legend>
        <div className="flex flex-wrap gap-2">
          {COLOR_KEYS.map((key) => (
            <label
              key={key}
              title={COLORS[key].label}
              className="relative grid size-8 cursor-pointer place-items-center rounded-full ring-offset-2 ring-offset-popover has-checked:ring-2 has-checked:ring-foreground has-focus-visible:ring-2 has-focus-visible:ring-ring"
              style={{ backgroundImage: gradient(key) }}
            >
              <input
                type="radio"
                name={`${ids}-color`}
                value={key}
                checked={color === key}
                onChange={() => setColor(key)}
                className="sr-only"
              />
              <span className="sr-only">{COLORS[key].label}</span>
              {color === key && (
                <CheckIcon aria-hidden className="size-4 text-white" />
              )}
            </label>
          ))}
          <ColorPicker
            value={custom ?? DEFAULT_CUSTOM}
            onValueChange={(value) => {
              if (!isCustomColor(value)) return
              setCustom(value)
              setColor(value)
            }}
            aria-label="Custom colour"
          >
            <ColorPickerTrigger
              variant="ghost"
              title="Custom"
              aria-pressed={isCustomColor(color)}
              className="relative grid size-8 place-items-center rounded-full p-0 ring-offset-2 ring-offset-popover hover:opacity-90 aria-pressed:ring-2 aria-pressed:ring-foreground"
              // Until one is picked, a colour wheel says what it is for.
              style={{
                backgroundImage: custom
                  ? gradient(custom)
                  : "conic-gradient(oklch(0.65 0.2 0), oklch(0.65 0.2 90), oklch(0.65 0.2 180), oklch(0.65 0.2 270), oklch(0.65 0.2 360))",
              }}
            >
              <span className="sr-only">Custom</span>
              {isCustomColor(color) ? (
                <CheckIcon aria-hidden className="size-4 text-white" />
              ) : (
                <PipetteIcon aria-hidden className="size-4 text-white" />
              )}
            </ColorPickerTrigger>
            <ColorPickerContent />
          </ColorPicker>
        </div>
      </fieldset>

      <div className="grid gap-2">
        <Label htmlFor={`${ids}-notes`}>
          Notes{" "}
          <span className="font-normal text-muted-foreground">(optional)</span>
        </Label>
        <Textarea
          id={`${ids}-notes`}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Anything worth remembering"
          maxLength={500}
          rows={3}
        />
      </div>

      {submitted && (titleMissing || dayMissing) && (
        <p role="alert" className="text-sm text-destructive">
          {titleMissing && dayMissing
            ? "Give it a title and a date."
            : titleMissing
              ? "Give it a title."
              : "Pick a date."}
        </p>
      )}

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">{initial ? "Save" : "Add event"}</Button>
      </DialogFooter>
    </form>
  )
})
