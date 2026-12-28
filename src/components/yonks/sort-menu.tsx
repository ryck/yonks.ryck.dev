import { ArrowDownUpIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useSortMode } from "@/hooks/use-sort-mode"
import { SORT_MODES, isSortMode, setSortMode } from "@/lib/sort"

/** How the events are ordered: by date, by hand, or by title. */
export function SortMenu() {
  const mode = useSortMode()
  const label = SORT_MODES.find((m) => m.value === mode)?.label
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button variant="outline" aria-label={`Sort: ${label}`}>
            <ArrowDownUpIcon data-icon="inline-start" />
            <span className="max-sm:sr-only">{label}</span>
          </Button>
        }
      />
      <DropdownMenuContent align="end" className="w-44">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Sort</DropdownMenuLabel>
          <DropdownMenuRadioGroup
            value={mode}
            onValueChange={(value) => {
              if (isSortMode(value)) setSortMode(value)
            }}
          >
            {SORT_MODES.map((m) => (
              <DropdownMenuRadioItem key={m.value} value={m.value}>
                {m.label}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
