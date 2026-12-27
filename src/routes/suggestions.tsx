import { Link, createFileRoute, useNavigate } from "@tanstack/react-router"
import { ArrowLeftIcon } from "lucide-react"

import { SiteShell } from "@/components/site-shell"
import { buttonVariants } from "@/components/ui/button"
import { SuggestionsCard } from "@/components/yonks/suggestions-card"
import { SUGGESTIONS } from "@/data/suggestions"
import { jsonLd, pageTitle, seo } from "@/lib/seo"
import { site } from "@/lib/site"

const TITLE = pageTitle("Suggestions")
const DESCRIPTION =
  "Christmas, Easter, the Moon landing, Y2038 and more: dates worth counting to or from, added in one tap."

export const Route = createFileRoute("/suggestions")({
  head: () => ({
    ...seo({ title: TITLE, description: DESCRIPTION, path: "/suggestions" }),
    scripts: [
      jsonLd({
        "@type": "CollectionPage",
        name: TITLE,
        description: DESCRIPTION,
        url: `${site.url}/suggestions`,
        // Names only: holidays aren't schema.org Events, which need a place.
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: SUGGESTIONS.length,
          itemListElement: SUGGESTIONS.map((s, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: s.title,
          })),
        },
      }),
    ],
  }),
  component: SuggestionsPage,
})

function SuggestionsPage() {
  const navigate = useNavigate()
  return (
    <SiteShell>
      <main className="mx-auto max-w-5xl px-6 py-10 sm:py-14">
        <h1 className="font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
          Suggestions.
        </h1>
        <p className="mt-2 max-w-md text-muted-foreground">
          Days worth counting to, and moments worth counting from. Tap one to
          add it to your events.
        </p>

        <SuggestionsCard
          className="mt-10"
          // Home, where the new event is.
          onAdded={() => void navigate({ to: "/" })}
          title="Ready to count"
          description="Dates that come round every year, and a few that won’t."
          action={
            <Link to="/" className={buttonVariants()}>
              <ArrowLeftIcon />
              Events
            </Link>
          }
        />
      </main>
    </SiteShell>
  )
}
