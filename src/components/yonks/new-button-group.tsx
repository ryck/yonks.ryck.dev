import { useAppHotkeys } from "@tanstack/react-hotkeys"
import { Link } from "@tanstack/react-router"
import {
  ChevronDownIcon,
  DownloadIcon,
  KeyboardIcon,
  PlusIcon,
  SparklesIcon,
  UploadIcon,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { ButtonGroup, ButtonGroupSeparator } from "@/components/ui/button-group"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

import { useAppCommands } from "@/components/app-commands"
import { Keys } from "@/components/keys"

import { exportEvents, useImport } from "./backup-actions"

/**
 * New, the main action, split from a chevron that opens Suggestions, Import
 * and Export:
 * one control wherever an event can be added. Export needs events to save.
 */
export function NewButtonGroup({
  onNew,
  canExport,
}: {
  onNew: () => void
  canExport: boolean
}) {
  const { openShortcuts } = useAppCommands()
  const picker = useImport()
  const hotkeys = useAppHotkeys()
  return (
    <ButtonGroup>
      {picker.input}
      <Tooltip>
        <TooltipTrigger render={<Button onClick={onNew} />}>
          <PlusIcon />
          New
        </TooltipTrigger>
        <TooltipContent>
          New event
          {hotkeys["events.new"].hotkey && (
            <Keys hotkey={hotkeys["events.new"].hotkey} />
          )}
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
            onClick={openShortcuts}
          >
            <KeyboardIcon />
            Keyboard shortcuts
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </ButtonGroup>
  )
}
