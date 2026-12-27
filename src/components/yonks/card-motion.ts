/** How an event card enters and leaves a list: spread on its `motion.li`. */
export const CARD_MOTION = {
  initial: { opacity: 0, y: 12, scale: 0.97 },
  animate: { opacity: 1, y: 0, scale: 1 },
  exit: { opacity: 0, scale: 0.9 },
  transition: { type: "spring", stiffness: 380, damping: 32 },
} as const
