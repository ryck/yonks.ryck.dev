import type { Count } from "./duration"

/**
 * The type size for a count, by how much it has to say: a lone "28 weeks" goes
 * big, a three-part combined count steps down so it still fits the card.
 * Measured in characters, figures and units together, without separators.
 */
export function countSize(parts: Count["parts"]): string {
  const length = parts.reduce((sum, p) => sum + p.n.length + p.unit.length, 0)
  if (length <= 8) return "text-4xl"
  if (length <= 11) return "text-3xl"
  if (length <= 16) return "text-2xl"
  return "text-xl"
}
