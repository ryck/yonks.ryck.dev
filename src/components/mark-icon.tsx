import type { SVGProps } from "react"

/**
 * The project mark: the family's rounded frame, with now (the amber dot)
 * between since and until. Kept in sync with `public/favicon.svg` and
 * `scripts/og-image.html`.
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
        <rect x="6" y="10" width="52" height="44" rx="10" />
        <path d="M22 26 L16 32 L22 38" />
        <path d="M42 26 L48 32 L42 38" />
      </g>
      <circle cx="32" cy="32" r="5.5" fill="var(--primary)" />
    </svg>
  )
}
