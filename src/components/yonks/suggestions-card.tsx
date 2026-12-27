import type { ReactNode } from "react"

import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { SUGGESTIONS, toDraft } from "@/data/suggestions"
import { useEvents } from "@/hooks/use-events"
import { useNow } from "@/hooks/use-now"
import { addEvent } from "@/lib/store"

import { StaticSuggestions } from "./static-suggestions"
import { Suggestions } from "./suggestions"

/**
 * The suggestions in a card, with a title, a line under it and an action at
 * the top right. The home page's empty state and /suggestions both use it.
 */
export function SuggestionsCard({
  title,
  description,
  action,
  onAdded,
  className,
}: {
  title: string
  description: string
  action?: ReactNode
  /** After a suggestion has been added. */
  onAdded?: () => void
  className?: string
}) {
  const events = useEvents()
  const now = useNow(60_000)
  const added = new Set(
    (events ?? []).flatMap((e) => (e.suggestion ? [e.suggestion] : []))
  )
  const allAdded = SUGGESTIONS.every((s) => added.has(s.id))

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
        {action && <CardAction>{action}</CardAction>}
      </CardHeader>
      {/* Placeholders with the names until storage has been read, so the
          prerendered page has them and added ones never flash up. */}
      <CardContent>
        {!events ? (
          <StaticSuggestions />
        ) : allAdded ? (
          <p className="text-sm text-muted-foreground">
            You’ve added every suggestion.
          </p>
        ) : (
          <Suggestions
            added={added}
            now={now}
            onAdd={(suggestion) => {
              addEvent(toDraft(suggestion, new Date()))
              onAdded?.()
            }}
          />
        )}
      </CardContent>
    </Card>
  )
}
