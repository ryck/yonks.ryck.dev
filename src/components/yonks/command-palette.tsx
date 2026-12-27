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
import { type ComponentType, Fragment, useRef } from "react"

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
import { toggleTheme } from "@/components/theme-toggle"

import { exportEvents, useImport } from "./backup-actions"

type Action = {
  label: string
  icon: ComponentType
  run: () => void
  keys?: string
  disabled?: boolean
}

/**
 * Every action in one searchable list, with its key: ⌘K (Ctrl+K) from
 * anywhere on the home page. An action runs once the palette has closed, so
 * the dialog it opens, or the field it focuses, keeps the focus.
 */
export function CommandPalette({
  open,
  onOpenChange,
  onNew,
  onSearch,
  onShortcuts,
  canExport,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onNew: () => void
  /** Only when there's a search box to go to. */
  onSearch?: () => void
  onShortcuts: () => void
  canExport: boolean
}) {
  const navigate = useNavigate()
  const picker = useImport()
  const pending = useRef<(() => void) | null>(null)

  const groups: { heading: string; actions: Action[] }[] = [
    {
      heading: "Events",
      actions: [
        { label: "New event", icon: PlusIcon, run: onNew, keys: "N" },
        ...(onSearch
          ? [
              {
                label: "Search events",
                icon: SearchIcon,
                run: onSearch,
                keys: "/",
              },
            ]
          : []),
        {
          label: "Suggestions",
          icon: SparklesIcon,
          run: () => void navigate({ to: "/suggestions" }),
        },
      ],
    },
    {
      heading: "Backup",
      actions: [
        { label: "Import events", icon: UploadIcon, run: picker.open },
        {
          label: "Export events",
          icon: DownloadIcon,
          run: exportEvents,
          disabled: !canExport,
        },
      ],
    },
    {
      heading: "General",
      actions: [
        { label: "Toggle theme", icon: SunMoonIcon, run: toggleTheme },
        {
          label: "Keyboard shortcuts",
          icon: KeyboardIcon,
          run: onShortcuts,
          keys: "?",
        },
      ],
    },
  ]

  return (
    <>
      {picker.input}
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
        <Command>
          <CommandInput placeholder="Type a command…" />
          <CommandList className="max-h-[min(26rem,70vh)]">
            <CommandEmpty>No such command.</CommandEmpty>
            {groups.map(({ heading, actions }, i) => (
              <Fragment key={heading}>
                {i > 0 && <CommandSeparator />}
                <CommandGroup heading={heading}>
                  {actions.map(({ label, icon: Icon, run, keys, disabled }) => (
                    <CommandItem
                      key={label}
                      disabled={disabled}
                      onSelect={() => {
                        pending.current = run
                        onOpenChange(false)
                      }}
                    >
                      <Icon />
                      {label}
                      {keys && <CommandShortcut>{keys}</CommandShortcut>}
                    </CommandItem>
                  ))}
                </CommandGroup>
              </Fragment>
            ))}
          </CommandList>
        </Command>
      </CommandDialog>
    </>
  )
}
