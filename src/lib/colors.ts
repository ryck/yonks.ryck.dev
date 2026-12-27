/**
 * Event colours. Each is a pair of stops for the card's gradient, both dark
 * enough for white text (≥ 4.5:1) so the card reads the same in either theme.
 */
export const COLORS = {
  coral: {
    label: "Coral",
    from: "oklch(0.58 0.2 25)",
    to: "oklch(0.5 0.19 5)",
  },
  amber: {
    label: "Amber",
    from: "oklch(0.6 0.15 60)",
    to: "oklch(0.52 0.16 35)",
  },
  lime: {
    label: "Lime",
    from: "oklch(0.55 0.14 135)",
    to: "oklch(0.47 0.12 160)",
  },
  teal: {
    label: "Teal",
    from: "oklch(0.55 0.11 180)",
    to: "oklch(0.47 0.1 215)",
  },
  sky: {
    label: "Sky",
    from: "oklch(0.56 0.14 235)",
    to: "oklch(0.47 0.17 260)",
  },
  indigo: {
    label: "Indigo",
    from: "oklch(0.5 0.2 270)",
    to: "oklch(0.44 0.2 290)",
  },
  violet: {
    label: "Violet",
    from: "oklch(0.52 0.21 300)",
    to: "oklch(0.45 0.2 320)",
  },
  pink: { label: "Pink", from: "oklch(0.57 0.2 350)", to: "oklch(0.5 0.2 15)" },
  slate: {
    label: "Slate",
    from: "oklch(0.48 0.03 255)",
    to: "oklch(0.36 0.03 265)",
  },
} as const

export type ColorKey = keyof typeof COLORS

export const COLOR_KEYS = Object.keys(COLORS) as ColorKey[]

export function gradient(key: ColorKey): string {
  const { from, to } = COLORS[key]
  return `linear-gradient(135deg, ${from}, ${to})`
}
