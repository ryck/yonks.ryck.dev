import { createFileRoute } from "@tanstack/react-router"

import { Eyebrow } from "@/components/eyebrow"
import { InlineText } from "@/components/inline-text"
import {
  PageContentsBar,
  PageContentsBody,
  usePageContents,
} from "@/components/page-contents"
import { SiteShell } from "@/components/site-shell"
import markdown from "../../CHANGELOG.md?raw"
import type { TableOfContentsItem } from "@/hooks/use-table-of-contents"
import { formatDay, parseChangelog } from "@/lib/changelog"
import { textLink } from "@/lib/link"
import { pageTitle, seo } from "@/lib/seo"
import { site } from "@/lib/site"

const TITLE = pageTitle("Changelog")
const DESCRIPTION = "What changed in yonks, day by day."

// Not linked from anywhere yet.
export const Route = createFileRoute("/changelog")({
  head: () =>
    seo({ title: TITLE, description: DESCRIPTION, path: "/changelog" }),
  component: Changelog,
})

const changelog = parseChangelog(markdown)

const toc: TableOfContentsItem[] = changelog.days.map((day) => ({
  id: day.date,
  title: formatDay(day.date),
  depth: 2,
}))

function Changelog() {
  const contents = usePageContents(toc)

  return (
    <SiteShell>
      <main className="mx-auto w-full max-w-5xl px-6 pt-16 pb-24">
        <Eyebrow>Changelog</Eyebrow>
        <h1 className="mt-4 font-heading text-4xl font-medium tracking-tight">
          What changed, and when
        </h1>
        {changelog.intro.map((paragraph) => (
          <p
            key={paragraph}
            className="mt-4 max-w-xl text-pretty text-muted-foreground"
          >
            <InlineText text={paragraph} />
          </p>
        ))}
        <p className="mt-4 text-muted-foreground">
          <a
            href={site.changelog}
            target="_blank"
            rel="noreferrer"
            className={textLink}
          >
            View on GitHub
          </a>
        </p>

        <PageContentsBar {...contents} />
        <PageContentsBody {...contents}>
          {changelog.days.map((day) => (
            <section key={day.date} id={day.date} className="mt-16">
              <h2 className="font-heading text-2xl font-medium">
                <time dateTime={day.date}>{formatDay(day.date)}</time>
              </h2>
              {day.groups.map((group) => (
                <div key={group.title} className="mt-6">
                  <h3 className="mb-2 font-mono text-xs tracking-[0.2em] text-primary uppercase">
                    {group.title}
                  </h3>
                  <ul className="max-w-2xl list-disc space-y-2 pl-5 text-sm text-pretty wrap-anywhere text-muted-foreground">
                    {group.entries.map((entry) => (
                      <li key={entry}>
                        <InlineText text={entry} />
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </section>
          ))}
        </PageContentsBody>
      </main>
    </SiteShell>
  )
}
