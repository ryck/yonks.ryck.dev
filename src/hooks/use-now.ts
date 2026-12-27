import { useEffect, useState } from "react"

/**
 * The current time, ticking every `interval` ms, so counters move on their own.
 * The prerendered HTML never shows a count, so the build time never reaches
 * the page: the state is first set in the browser, on hydration.
 */
export function useNow(interval: number): Date {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), interval)
    return () => clearInterval(id)
  }, [interval])
  return now
}
