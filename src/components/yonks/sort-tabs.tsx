import {
  ArrowDownAZIcon,
  CalendarDaysIcon,
  GripVerticalIcon,
  type LucideIcon,
  PaletteIcon,
} from "lucide-react"

import { TabsList, TabsTrigger } from "@/components/ui/tabs"
import { SORT_MODES, type SortMode } from "@/lib/sort"

const ICONS: Record<SortMode, LucideIcon> = {
  date: CalendarDaysIcon,
  custom: GripVerticalIcon,
  title: ArrowDownAZIcon,
  colour: PaletteIcon,
}

/**
 * How the events are ordered, as tabs over the list: the list is their
 * panel. Icons alone on narrow screens, where the names are for screen
 * readers only. Goes inside a `Tabs` whose value is the sort mode.
 */
export function SortTabs() {
  return (
    <TabsList aria-label="Sort">
      {SORT_MODES.map(({ value, label }) => {
        const Icon = ICONS[value]
        return (
          <TabsTrigger key={value} value={value} className="px-2">
            <Icon aria-hidden />
            <span className="max-md:sr-only">{label}</span>
          </TabsTrigger>
        )
      })}
    </TabsList>
  )
}
