import type { SVGProps } from "react"

/**
 * The project mark: a calendar page with an amber day.
 * Kept in sync with `public/favicon.svg`.
 */
export function MarkIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden {...props}>
      <g
        fill="none"
        stroke="currentColor"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="8" y="12" width="48" height="44" rx="8" />
        <path d="M8 26 H56" />
        <path d="M22 6 V16" />
        <path d="M42 6 V16" />
      </g>
      {/* The day carries the accent. */}
      <rect x="34" y="34" width="12" height="12" rx="3" fill="var(--primary)" />
    </svg>
  )
}
