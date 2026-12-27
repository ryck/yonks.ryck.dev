import { SearchIcon } from "lucide-react"
import type { RefObject } from "react"

import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import { Kbd } from "@/components/ui/kbd"
import type { YonkEvent } from "@/lib/events"

/** Above this many events, the list gets a search box. */
export const SEARCH_FROM = 8

/** Lower case, without accents: "Café" finds "cafe". */
function fold(text: string): string {
  return text.normalize("NFD").replaceAll(/\p{M}/gu, "").toLowerCase()
}

/** The events whose title or notes contain `query`. */
export function searchEvents(events: YonkEvent[], query: string): YonkEvent[] {
  const q = fold(query.trim())
  if (!q) return events
  return events.filter((e) => fold(`${e.title}\n${e.notes ?? ""}`).includes(q))
}

/** Filters the events as you type. `/` focuses it; Esc clears it, then leaves. */
export function EventSearch({
  value,
  onChange,
  inputRef,
}: {
  value: string
  onChange: (value: string) => void
  inputRef: RefObject<HTMLInputElement | null>
}) {
  return (
    <InputGroup className="max-w-xs">
      <InputGroupAddon>
        <SearchIcon />
      </InputGroupAddon>
      <InputGroupInput
        ref={inputRef}
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key !== "Escape") return
          e.preventDefault()
          if (value) onChange("")
          else e.currentTarget.blur()
        }}
        placeholder="Search events"
        aria-label="Search events"
        autoComplete="off"
      />
      {!value && (
        <InputGroupAddon align="inline-end" className="pointer-coarse:hidden">
          <Kbd>/</Kbd>
        </InputGroupAddon>
      )}
    </InputGroup>
  )
}
