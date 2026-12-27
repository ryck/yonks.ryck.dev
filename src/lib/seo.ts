import { site } from "./site"

export const TAGLINE = "Count the moments that count"

/** The site's own title, for the home page and anywhere that has none. */
export const SITE_TITLE = `yonks - ${TAGLINE}`

/** A page's title: "yonks - Suggestions - Count the moments that count". */
export function pageTitle(page: string): string {
  return `yonks - ${page} - ${TAGLINE}`
}
export const SITE_DESCRIPTION =
  "A day counter and countdown for the web: add events with an emoji and a colour, and see how long since or until each one. Kept in your browser, and nowhere else."

/**
 * A page's own head tags: its title and description, for search and for
 * shares, and the canonical URL. The root route adds what every page shares.
 */
export function seo({
  title,
  description,
  path,
}: {
  title: string
  description: string
  path: string
}) {
  const url = `${site.url}${path}`
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:url", content: url },
      { property: "og:image:alt", content: title },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
    ],
    links: [{ rel: "canonical", href: url }],
  }
}

/** A JSON-LD block, for a route's `head().scripts`. */
export function jsonLd(data: Record<string, unknown>) {
  return {
    type: "application/ld+json",
    children: JSON.stringify({ "@context": "https://schema.org", ...data }),
  }
}
