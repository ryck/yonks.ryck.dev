/**
 * Requests from the app-wide commands to the home page, which owns the event
 * dialog and the search box. A request made elsewhere waits for home to mount.
 */
export type PageRequest = "new" | "search"

const pending = new Set<PageRequest>()
const EVENT = "yonks:request"

export function request(what: PageRequest) {
  pending.add(what)
  window.dispatchEvent(new CustomEvent(EVENT))
}

/** Hands each pending request to `handle`, now and as they come. */
export function onRequests(handle: (what: PageRequest) => void): () => void {
  function flush() {
    for (const what of pending) {
      pending.delete(what)
      handle(what)
    }
  }
  flush()
  window.addEventListener(EVENT, flush)
  return () => window.removeEventListener(EVENT, flush)
}
