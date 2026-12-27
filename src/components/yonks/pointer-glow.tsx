import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
} from "motion/react"
import type { PointerEvent } from "react"

/**
 * A faint light that follows the pointer across a card. Spread `handlers` on
 * the card, which must be `relative` and `overflow-hidden`, and render `layer`
 * inside it, under the content.
 *
 * Motion values carry the position, so moving the pointer re-renders nothing.
 */
export function usePointerGlow() {
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const opacity = useSpring(0, { stiffness: 200, damping: 30 })
  const background = useMotionTemplate`radial-gradient(14rem circle at ${x}px ${y}px, rgb(255 255 255 / 0.1), transparent 70%)`

  function track(event: PointerEvent<HTMLElement>) {
    const rect = event.currentTarget.getBoundingClientRect()
    x.set(event.clientX - rect.left)
    y.set(event.clientY - rect.top)
  }

  const handlers = {
    onPointerEnter(event: PointerEvent<HTMLElement>) {
      track(event)
      opacity.set(1)
    },
    onPointerMove: track,
    onPointerLeave() {
      opacity.set(0)
    },
  }

  const layer = (
    <motion.div
      aria-hidden
      className="pointer-events-none absolute inset-0"
      style={{ background, opacity }}
    />
  )

  return { handlers, layer }
}
