import { useEffect, useState } from "react"

/** How long until the next whole minute, in ms. */
const toNextMinute = (date: Date) =>
  60_000 - (date.getSeconds() * 1000 + date.getMilliseconds())

/**
 * The current time, updated as each minute turns: nothing shows seconds, so a
 * count can only change then. Timed to the turn of the minute, not to when
 * the page loaded, so a count never lags. A tab that comes back from the
 * background catches up at once, as its timers may have been held back.
 *
 * The prerendered HTML never shows a count, so the build time never reaches
 * the page: the state is first set in the browser, on hydration.
 */
export function useNow(): Date {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>
    const tick = () => {
      const date = new Date()
      setNow(date)
      clearTimeout(timer)
      timer = setTimeout(tick, toNextMinute(date))
    }
    timer = setTimeout(tick, toNextMinute(new Date()))
    const onVisible = () => {
      if (document.visibilityState === "visible") tick()
    }
    document.addEventListener("visibilitychange", onVisible)
    return () => {
      clearTimeout(timer)
      document.removeEventListener("visibilitychange", onVisible)
    }
  }, [])
  return now
}
