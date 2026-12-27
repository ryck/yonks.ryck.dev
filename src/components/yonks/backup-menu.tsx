import { DownloadIcon, EllipsisIcon, UploadIcon } from "lucide-react"
import { type ChangeEvent, useRef } from "react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { backupFileName, fromBackup, toBackup } from "@/lib/backup"
import { download } from "@/lib/download"
import { getEvents, importEvents } from "@/lib/store"

/** Saves every event to a JSON file: the way to move them to another browser. */
export function exportEvents() {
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
export function useImport() {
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

/** Export and Import, beside Suggestions and New once there are events. */
export function BackupMenu() {
  const picker = useImport()
  return (
    <>
      {picker.input}
      <DropdownMenu>
        <DropdownMenuTrigger
          render={<Button variant="outline" size="icon" aria-label="More" />}
        >
          <EllipsisIcon />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-auto">
          <DropdownMenuItem onClick={exportEvents}>
            <DownloadIcon />
            Export events
          </DropdownMenuItem>
          <DropdownMenuItem onClick={picker.open}>
            <UploadIcon />
            Import events
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  )
}
