import { Link, createFileRoute } from "@tanstack/react-router"
import { ArrowLeftIcon } from "lucide-react"

import { SiteShell } from "@/components/site-shell"
import { buttonVariants } from "@/components/ui/button"
import { SuggestionsCard } from "@/components/yonks/suggestions-card"
import { seo } from "@/lib/seo"

export const Route = createFileRoute("/suggestions")({
  head: () =>
    seo({
      title: "Suggestions — yonks",
      description:
        "Christmas, Easter, the Moon landing, Y2038 and more: dates worth counting to or from, added in one tap.",
      path: "/suggestions",
    }),
  component: SuggestionsPage,
})

function SuggestionsPage() {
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
