import { HotkeysProvider, useAppHotkeys } from "@tanstack/react-hotkeys"
import { useNavigate } from "@tanstack/react-router"
import {
  DownloadIcon,
  KeyboardIcon,
  PlusIcon,
  SearchIcon,
  SparklesIcon,
  SunMoonIcon,
  UploadIcon,
} from "lucide-react"
import { type ComponentType, Fragment, useId, useRef } from "react"

import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command"
import { Keys } from "@/components/keys"
import { toggleTheme } from "@/components/theme-toggle"
import type { appHotkeys } from "@/lib/app-hotkeys"
import { SORT_MODES, type SortMode } from "@/lib/sort"

import { exportEvents } from "./backup-actions"
import { SORT_ICONS } from "./sort-tabs"

type Action = {
  label: string
  icon: ComponentType
  run: () => void
  hotkey?: keyof typeof appHotkeys
  disabled?: boolean
}

/**
 * Every action in one searchable list, with its keys: ⌘K (Ctrl+K) on the
 * home page. An action runs once the palette has closed, so
 * the dialog it opens, or the field it focuses, keeps the focus.
 */
export function CommandPalette({
  open,
  onOpenChange,
  onNew,
  onSearch,
  onImport,
  onShortcuts,
  onSort,
  canExport,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onNew: () => void
  /** Only when there's a search box to go to. */
  onSearch?: () => void
  onImport: () => void
  onShortcuts: () => void
  /** Only when there's more than one event to sort. */
  onSort?: (mode: SortMode) => void
  canExport: boolean
}) {
  const navigate = useNavigate()
  const hotkeys = useAppHotkeys()
  const scope = `commands-${useId()}`
  const pending = useRef<(() => void) | null>(null)

  const groups: { heading: string; actions: Action[] }[] = [
    {
      heading: "Events",
      actions: [
        {
          label: "New event",
          icon: PlusIcon,
          run: onNew,
          hotkey: "events.new",
        },
        ...(onSearch
          ? [
              {
                label: "Search events",
                icon: SearchIcon,
                run: onSearch,
                hotkey: "events.search" as const,
              },
            ]
          : []),
        {
          label: "Suggestions",
          icon: SparklesIcon,
          run: () => void navigate({ to: "/suggestions" }),
          hotkey: "nav.suggestions",
        },
      ],
    },
    ...(onSort
      ? [
          {
            heading: "Sort",
            actions: SORT_MODES.map(({ value, hotkey }) => ({
              label: hotkeys[hotkey].meta?.name ?? value,
              icon: SORT_ICONS[value],
              run: () => onSort(value),
              hotkey,
            })),
          },
        ]
      : []),
    {
      heading: "Backup",
      actions: [
        {
          label: "Import events",
          icon: UploadIcon,
          run: onImport,
          hotkey: "events.import",
        },
        {
          label: "Export events",
          icon: DownloadIcon,
          run: exportEvents,
          hotkey: "events.export",
          disabled: !canExport,
        },
      ],
    },
    {
      heading: "General",
      actions: [
        {
          label: "Toggle theme",
          icon: SunMoonIcon,
          run: toggleTheme,
          hotkey: "theme.toggle",
        },
        {
          label: "Keyboard shortcuts",
          icon: KeyboardIcon,
          run: onShortcuts,
          hotkey: "shortcuts.open",
        },
      ],
    },
  ]

  return (
    <CommandDialog
      open={open}
      onOpenChange={onOpenChange}
      onOpenChangeComplete={(isOpen) => {
        if (isOpen) return
        const run = pending.current
        pending.current = null
        run?.()
      }}
      title="Commands"
      description="Search for an action, and run it."
    >
      {/* The dialog is only the frame: the list needs its own Command. */}
      {/* Exclusive: the page's shortcuts sleep while the palette is open. */}
      <HotkeysProvider scope={scope} exclusive>
        <Command>
          <CommandInput placeholder="Type a command…" />
          <CommandList className="max-h-[min(26rem,70vh)]">
            <CommandEmpty>No such command.</CommandEmpty>
            {groups.map(({ heading, actions }, i) => (
              <Fragment key={heading}>
                {/* Only a line: the headings already divide the list, and a
                    listbox may hold options and groups, not separators. */}
                {i > 0 && <CommandSeparator aria-hidden />}
                <CommandGroup heading={heading}>
                  {actions.map(
                    ({ label, icon: Icon, run, hotkey, disabled }) => (
                      <CommandItem
                        key={label}
                        // In dark mode --muted is the popover's own colour,
                        // so the selected command wouldn't show: a step up.
                        className="dark:data-selected:bg-accent"
                        disabled={disabled}
                        onSelect={() => {
                          pending.current = run
                          onOpenChange(false)
                        }}
                      >
                        <Icon />
                        {label}
                        {hotkey && hotkeys[hotkey].hotkey && (
                          // In CommandShortcut, so the item hides its check for it.
                          <CommandShortcut className="tracking-normal">
                            <Keys hotkey={hotkeys[hotkey].hotkey} />
                          </CommandShortcut>
                        )}
                      </CommandItem>
                    )
                  )}
                </CommandGroup>
              </Fragment>
            ))}
          </CommandList>
        </Command>
      </HotkeysProvider>
    </CommandDialog>
  )
}
