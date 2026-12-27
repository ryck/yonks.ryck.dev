import { useSyncExternalStore } from "react"

const listeners = new Set<() => void>()

function notify() {
  for (const listener of listeners) listener()
}

function subscribe(listener: () => void) {
  if (listeners.size === 0) window.addEventListener("hashchange", notify)
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
    if (listeners.size === 0) window.removeEventListener("hashchange", notify)
  }
}

/**
 * The URL's fragment, `#…`, or "" before hydration: the prerendered HTML
 * can't know it.
 */
export function useHash(): string {
  return useSyncExternalStore(
    subscribe,
    () => window.location.hash,
    () => ""
  )
}

/** Drops the fragment from the URL, without a history entry or a scroll. */
export function clearHash() {
  const { pathname, search } = window.location
  history.replaceState(history.state, "", `${pathname}${search}`)
  notify()
}
