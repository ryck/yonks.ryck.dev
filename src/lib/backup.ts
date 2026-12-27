import { type YonkEvent, isYonkEvent, withLocalDate } from "./events"

/** What Export writes: the events, labelled so Import can tell its own. */
export type Backup = {
  app: "yonks"
  version: 1
  exportedAt: string
  events: YonkEvent[]
}

export function toBackup(events: YonkEvent[], now = new Date()): Backup {
  return { app: "yonks", version: 1, exportedAt: now.toISOString(), events }
}

/**
 * The events in a backup, or `null` when the text isn't one. Takes the
 * labelled object Export writes, or a bare array of events. Events that don't
 * check out are dropped; if none do, it isn't a backup.
 */
export function fromBackup(text: string): YonkEvent[] | null {
  let data: unknown
  try {
    data = JSON.parse(text)
  } catch {
    return null
  }
  const list = Array.isArray(data)
    ? data
    : typeof data === "object" &&
        data !== null &&
        (data as Partial<Backup>).app === "yonks" &&
        Array.isArray((data as Partial<Backup>).events)
      ? ((data as Backup).events as unknown[])
      : null
  if (!list) return null
  const events = list.filter(isYonkEvent).map(withLocalDate)
  return events.length === 0 && list.length > 0 ? null : events
}

/** The file Export saves, as `yonks-2026-12-27.json`. */
export function backupFileName(now = new Date()): string {
  const day = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("-")
  return `yonks-${day}.json`
}
