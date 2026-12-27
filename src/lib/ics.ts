import { addDays, addHours, lightFormat, startOfDay } from "date-fns"

import type { YonkEvent } from "./events"
import { site } from "./site"

/** Text for an iCalendar value: backslashes, separators and newlines escaped. */
function escape(text: string): string {
  return text
    .replaceAll("\\", "\\\\")
    .replaceAll(";", "\\;")
    .replaceAll(",", "\\,")
    .replaceAll(/\r?\n/g, "\\n")
}

/**
 * Folds a content line at 75 octets, as RFC 5545 asks, never inside a
 * character: an emoji is four.
 */
function fold(line: string): string {
  const encoder = new TextEncoder()
  const parts: string[] = []
  let part = ""
  let size = 0
  for (const char of line) {
    const bytes = encoder.encode(char).length
    // Continuation lines start with a space, which counts.
    if (size + bytes > (parts.length === 0 ? 75 : 74)) {
      parts.push(part)
      part = ""
      size = 0
    }
    part += char
    size += bytes
  }
  parts.push(part)
  return parts.join("\r\n ")
}

/** 20261227T120000Z */
function utc(date: Date): string {
  return date.toISOString().replaceAll(/[-:]|\.\d{3}/g, "")
}

/** 20261227, the local day. */
function day(date: Date): string {
  return lightFormat(date, "yyyyMMdd")
}

/**
 * The event as an .ics file, for a calendar app. One at local midnight is a
 * whole day; one with a time is an hour from then. A yearly event repeats
 * every year from its first date.
 */
export function toIcs(
  event: Pick<
    YonkEvent,
    "id" | "emoji" | "title" | "date" | "notes" | "repeat"
  >,
  now = new Date()
): string {
  const start = new Date(event.date)
  const allDay = start.getTime() === startOfDay(start).getTime()
  const when = allDay
    ? [
        `DTSTART;VALUE=DATE:${day(start)}`,
        `DTEND;VALUE=DATE:${day(addDays(start, 1))}`,
      ]
    : [`DTSTART:${utc(start)}`, `DTEND:${utc(addHours(start, 1))}`]
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//ryck.dev//yonks//EN",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:${event.id}@${new URL(site.url).host}`,
    `DTSTAMP:${utc(now)}`,
    ...when,
    ...(event.repeat === "yearly" ? ["RRULE:FREQ=YEARLY"] : []),
    `SUMMARY:${escape(`${event.emoji} ${event.title}`)}`,
    ...(event.notes ? [`DESCRIPTION:${escape(event.notes)}`] : []),
    "END:VEVENT",
    "END:VCALENDAR",
  ]
  return `${lines.map(fold).join("\r\n")}\r\n`
}

/** A file name from the title: "Mum's 70th!" → "mums-70th.ics". */
export function icsFileName(title: string): string {
  const slug = title
    .normalize("NFKD")
    .toLowerCase()
    .replaceAll(/[^a-z0-9\s-]/g, "")
    .trim()
    .replaceAll(/[\s-]+/g, "-")
  return `${slug || "event"}.ics`
}
