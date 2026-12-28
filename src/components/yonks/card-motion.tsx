import { motion } from "motion/react"
import { type ReactNode, useRef, useState } from "react"

/** How an event card enters and leaves a list. */
export const CARD_MOTION = {
  initial: { opacity: 0, y: 12, scale: 0.97 },
  animate: { opacity: 1, y: 0, scale: 1 },
  exit: { opacity: 0, scale: 0.9 },
  transition: { type: "spring", stiffness: 380, damping: 32 },
} as const

/**
 * When the nth card of a batch starts to fade in. The gaps shrink as the
 * batch goes on, 60ms, then 51, 43…, so a long one speeds up, and all of it
 * is in within 0.4s however many cards there are.
 */
export function revealDelay(index: number): number {
  const first = 0.06
  const ratio = 0.85
  return (first * (1 - ratio ** index)) / (1 - ratio)
}

/** Cards that come into view within this long of each other share a stagger. */
const BATCH_MS = 120

export type CardReveal = {
  /** Whether the card was in the list when it first showed. */
  waits: (id: string) => boolean
  /** The delay for a card just come into view: its place in the batch. */
  claim: () => number
}

/**
 * The reveal for one list. The cards there when it first shows fade in as
 * they come into view, staggered with the others arriving at the same time;
 * cards added later come in at once.
 */
export function useCardReveal(ids: readonly string[]): CardReveal {
  const [initial] = useState(() => new Set(ids))
  const batch = useRef({ count: 0, at: Number.NEGATIVE_INFINITY })
  return {
    waits: (id) => initial.has(id),
    claim: () => {
      const now = performance.now()
      if (now - batch.current.at > BATCH_MS) batch.current.count = 0
      batch.current.at = now
      return revealDelay(batch.current.count++)
    },
  }
}

/** A list item that enters, leaves and moves as an event card should. */
export function CardItem({
  id,
  reveal,
  layout = true,
  children,
}: {
  id: string
  reveal: CardReveal
  /** Whether it glides to a new place: not while a drag moves it there. */
  layout?: boolean
  children: ReactNode
}) {
  // null until the card is in view; then the delay it fades in after.
  const [delay, setDelay] = useState<number | null>(() =>
    reveal.waits(id) ? null : 0
  )
  return (
    <motion.li
      layout={layout}
      initial={CARD_MOTION.initial}
      animate={
        delay === null
          ? undefined
          : {
              ...CARD_MOTION.animate,
              // On `animate` alone, so it never holds up an exit or a move.
              transition: { ...CARD_MOTION.transition, delay },
            }
      }
      exit={CARD_MOTION.exit}
      transition={CARD_MOTION.transition}
      viewport={{ once: true, amount: 0.15 }}
      onViewportEnter={() => {
        if (delay !== null) return
        setDelay(reveal.claim())
      }}
    >
      {children}
    </motion.li>
  )
}
