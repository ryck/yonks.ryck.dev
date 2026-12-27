import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
} from "motion/react"
import { type PointerEvent, useState } from "react"

type Ripple = { id: number; x: number; y: number; size: number }

/**
 * A light that follows the pointer across a card, and a ripple from wherever
 * it is pressed. Spread `handlers` on the card, which must be `relative` and
 * `overflow-hidden`, and render `layer` inside it, under the content.
 *
 * Motion values carry the position, so moving the pointer re-renders nothing.
 */
export function usePointerGlow() {
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const opacity = useSpring(0, { stiffness: 260, damping: 30 })
  const background = useMotionTemplate`radial-gradient(18rem circle at ${x}px ${y}px, rgb(255 255 255 / 0.22), transparent 70%)`
  const [ripples, setRipples] = useState<Ripple[]>([])

  function track(event: PointerEvent<HTMLElement>) {
    const rect = event.currentTarget.getBoundingClientRect()
    x.set(event.clientX - rect.left)
    y.set(event.clientY - rect.top)
    return rect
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
    onPointerDown(event: PointerEvent<HTMLElement>) {
      const rect = track(event)
      const px = event.clientX - rect.left
      const py = event.clientY - rect.top
      // Big enough to reach the farthest corner.
      const size =
        2 *
        Math.hypot(
          Math.max(px, rect.width - px),
          Math.max(py, rect.height - py)
        )
      setRipples((all) => [...all, { id: event.timeStamp, x: px, y: py, size }])
    },
  }

  const layer = (
    <>
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{ background, opacity }}
      />
      <AnimatePresence>
        {ripples.map((r) => (
          <motion.span
            key={r.id}
            aria-hidden
            className="pointer-events-none absolute rounded-full bg-white/25"
            style={{
              left: r.x - r.size / 2,
              top: r.y - r.size / 2,
              width: r.size,
              height: r.size,
            }}
            initial={{ scale: 0, opacity: 1 }}
            animate={{ scale: 1, opacity: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            onAnimationComplete={() =>
              setRipples((all) => all.filter((o) => o.id !== r.id))
            }
          />
        ))}
      </AnimatePresence>
    </>
  )

  return { handlers, layer }
}
