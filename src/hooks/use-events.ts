import { useSyncExternalStore } from "react"

import type { YonkEvent } from "@/lib/events"
import { getEvents, subscribe } from "@/lib/store"

/**
 * The stored events, or `null` while prerendering and hydrating: storage only
 * exists in the browser, so the static HTML cannot know what is in it.
 */
export function useEvents(): YonkEvent[] | null {
  return useSyncExternalStore(subscribe, getEvents, () => null)
}
