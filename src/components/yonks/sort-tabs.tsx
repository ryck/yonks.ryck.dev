import { useAppHotkeys } from "@tanstack/react-hotkeys"
import {
  ArrowDownAZIcon,
  CalendarDaysIcon,
  GripVerticalIcon,
  type LucideIcon,
  PaletteIcon,
} from "lucide-react"

import { Keys } from "@/components/keys"
import { TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { SORT_MODES, type SortMode } from "@/lib/sort"

export const SORT_ICONS: Record<SortMode, LucideIcon> = {
  date: CalendarDaysIcon,
  az: ArrowDownAZIcon,
  tint: PaletteIcon,
  custom: GripVerticalIcon,
}

/**
 * How the events are ordered, as tabs over the list: the list is their
 * panel. Icons alone on narrow screens, where the names are for screen
 * readers only; each tab's tooltip has its name and its shortcut (S then D
 * for date). Goes inside a `Tabs` whose value is the sort mode.
 */
export function SortTabs() {
  const hotkeys = useAppHotkeys()
  return (
    <TabsList aria-label="Sort">
      {SORT_MODES.map(({ value, label, hotkey }) => {
        const Icon = SORT_ICONS[value]
        const { hotkey: keys, meta } = hotkeys[hotkey]
        return (
          <Tooltip key={value}>
            <TooltipTrigger
              render={<TabsTrigger value={value} className="px-2" />}
            >
              <Icon aria-hidden />
              <span className="max-md:sr-only">{label}</span>
            </TooltipTrigger>
            <TooltipContent>
              {meta?.name}
              {keys && <Keys hotkey={keys} />}
            </TooltipContent>
          </Tooltip>
        )
      })}
    </TabsList>
  )
}
