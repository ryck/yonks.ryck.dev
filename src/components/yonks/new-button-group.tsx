import { Link } from "@tanstack/react-router"
import {
  ChevronDownIcon,
  DownloadIcon,
  KeyboardIcon,
  PlusIcon,
  SparklesIcon,
  UploadIcon,
} from "lucide-react"
import { type ChangeEvent, useRef } from "react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { ButtonGroup, ButtonGroupSeparator } from "@/components/ui/button-group"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Kbd } from "@/components/ui/kbd"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { backupFileName, fromBackup, toBackup } from "@/lib/backup"
import { download } from "@/lib/download"
import { getEvents, importEvents } from "@/lib/store"

/** Saves every event to a JSON file: the way to move them to another browser. */
function exportEvents() {
  const backup = toBackup(getEvents())
  download(
    backupFileName(),
    JSON.stringify(backup, null, 2),
    "application/json"
  )
}

function plural(n: number, word: string) {
  return `${n} ${word}${n === 1 ? "" : "s"}`
}

async function onFile(event: ChangeEvent<HTMLInputElement>) {
  const input = event.currentTarget
  const file = input.files?.[0]
  // Cleared, so choosing the same file again still fires a change.
  input.value = ""
  if (!file) return
  const events = fromBackup(await file.text())
  if (!events) {
    toast.error("That file isn’t a yonks backup.")
    return
  }
  const { added, replaced } = importEvents(events)
  toast.success(
    replaced > 0
      ? `Imported ${plural(added, "event")}, and updated ${plural(replaced, "event")}.`
      : `Imported ${plural(added, "event")}.`
  )
}

/**
 * Import's file picker: render `input` once, and call `open` from a button or
 * a menu item. Only the file's contents are read, in the browser.
 */
function useImport() {
  const ref = useRef<HTMLInputElement>(null)
  const input = (
    <input
      ref={ref}
      type="file"
      accept="application/json,.json"
      className="hidden"
      aria-hidden
      tabIndex={-1}
      onChange={onFile}
    />
  )
  return { input, open: () => ref.current?.click() }
}

/**
 * New, the main action, split from a chevron that opens Suggestions, Import
 * and Export:
 * one control wherever an event can be added. Export needs events to save.
 */
export function NewButtonGroup({
  onNew,
  onShortcuts,
  canExport,
}: {
  onNew: () => void
  onShortcuts: () => void
  canExport: boolean
}) {
  const picker = useImport()
  return (
    <ButtonGroup>
      {picker.input}
      <Tooltip>
        <TooltipTrigger render={<Button onClick={onNew} />}>
          <PlusIcon />
          New
        </TooltipTrigger>
        <TooltipContent>
          New event <Kbd>N</Kbd>
        </TooltipContent>
      </Tooltip>
      <ButtonGroupSeparator className="bg-primary-foreground/30" />
      <DropdownMenu>
        <DropdownMenuTrigger
          render={<Button size="icon" aria-label="More ways to add" />}
        >
          <ChevronDownIcon />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-auto">
          {/* A link: it navigates. */}
          <DropdownMenuItem render={<Link to="/suggestions" />}>
            <SparklesIcon />
            Suggestions
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={picker.open}>
            <UploadIcon />
            Import events
          </DropdownMenuItem>
          <DropdownMenuItem disabled={!canExport} onClick={exportEvents}>
            <DownloadIcon />
            Export events
          </DropdownMenuItem>
          {/* Keyboards only: no point on a phone. */}
          <DropdownMenuSeparator className="pointer-coarse:hidden" />
          <DropdownMenuItem
            className="pointer-coarse:hidden"
            onClick={onShortcuts}
          >
            <KeyboardIcon />
            Keyboard shortcuts
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </ButtonGroup>
  )
}
