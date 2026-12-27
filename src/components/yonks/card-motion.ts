import { useState } from "react"

/** How an event card enters and leaves a list: spread on its `motion.li`. */
export const CARD_MOTION = {
  initial: { opacity: 0, y: 12, scale: 0.97 },
  animate: { opacity: 1, y: 0, scale: 1 },
  exit: { opacity: 0, scale: 0.9 },
  transition: { type: "spring", stiffness: 380, damping: 32 },
} as const

/**
 * When the nth card starts to fade in. The gaps shrink as the list goes on,
 * 60ms, then 51, 43…, so a long list speeds up, and all of it is in within
 * 0.4s however many cards there are.
 */
export function revealDelay(index: number): number {
  const first = 0.06
  const ratio = 0.85
  return (first * (1 - ratio ** index)) / (1 - ratio)
}

/**
 * The motion props for each card of a list, staggered for the cards there
 * when the list first shows. Cards added later come in at once.
 */
export function useCardReveal(ids: readonly string[]) {
  const [delays] = useState(
    () => new Map(ids.map((id, index) => [id, revealDelay(index)]))
  )
  return (id: string) => ({
    ...CARD_MOTION,
    // On `animate` alone, so the delay never holds up a later exit or move.
    animate: {
      ...CARD_MOTION.animate,
      transition: { ...CARD_MOTION.transition, delay: delays.get(id) ?? 0 },
    },
  })
}
