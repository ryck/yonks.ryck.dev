import { type EventDraft, isEventDraft, localDate } from "./events"
import { site } from "./site"

/** The fragment a share link carries, after `#`: it never reaches a server. */
const PREFIX = "add="

function toBase64Url(text: string): string {
  const bytes = new TextEncoder().encode(text)
  let binary = ""
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary)
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replace(/=+$/, "")
}

function fromBase64Url(text: string): string {
  const binary = atob(text.replaceAll("-", "+").replaceAll("_", "/"))
  return new TextDecoder().decode(
    Uint8Array.from(binary, (char) => char.charCodeAt(0))
  )
}

/** A link that offers the event to whoever opens it. */
export function shareUrl(event: EventDraft): string {
  const { emoji, title, date, unit, color, notes, repeat } = event
  const data = {
    emoji,
    title,
    date,
    unit,
    color,
    ...(notes && { notes }),
    ...(repeat && { repeat }),
  }
  return `${site.url}/#${PREFIX}${toBase64Url(JSON.stringify(data))}`
}

/** The event in a share link's fragment (`#add=…`), or null if there's none. */
export function decodeShare(hash: string): EventDraft | null {
  const fragment = hash.replace(/^#/, "")
  if (!fragment.startsWith(PREFIX)) return null
  try {
    const data: unknown = JSON.parse(
      fromBase64Url(fragment.slice(PREFIX.length))
    )
    if (!isEventDraft(data)) return null
    const { emoji, title, date, unit, color, notes, repeat } = data
    return {
      emoji,
      title,
      date: localDate(date),
      unit,
      color,
      ...(notes && { notes }),
      ...(repeat && { repeat }),
    }
  } catch {
    return null
  }
}
