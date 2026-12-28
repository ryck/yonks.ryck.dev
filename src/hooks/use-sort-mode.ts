import { useSyncExternalStore } from "react"

import { type SortMode, getSortMode, subscribeSortMode } from "@/lib/sort"

/** How the events are ordered; by date until storage has been read. */
export function useSortMode(): SortMode {
  return useSyncExternalStore(subscribeSortMode, getSortMode, () => "date")
}
