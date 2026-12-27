import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Kbd } from "@/components/ui/kbd"

import { modKey } from "@/hooks/use-shortcuts"

/** The keys; `mod+` shows as ⌘ or Ctrl. Rendered only once open, in the browser. */
export const SHORTCUTS: { keys: string; what: string }[] = [
  { keys: "mod+K", what: "Commands" },
  { keys: "N", what: "New event" },
  { keys: "/", what: "Search events" },
  { keys: "?", what: "Keyboard shortcuts" },
  { keys: "Esc", what: "Close, or clear the search" },
]

/** The keyboard shortcuts, from `?` or the New menu. */
export function ShortcutsDialog({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Keyboard shortcuts</DialogTitle>
          <DialogDescription>
            Anywhere on the page, when you’re not typing.
          </DialogDescription>
        </DialogHeader>
        <dl className="grid grid-cols-[1fr_auto] gap-x-6 gap-y-2.5 text-sm">
          {SHORTCUTS.map(({ keys, what }) => (
            <div key={keys} className="col-span-2 grid grid-cols-subgrid">
              <dt>{what}</dt>
              <dd className="justify-self-end">
                <Kbd>{keys.replace("mod+", modKey())}</Kbd>
              </dd>
            </div>
          ))}
        </dl>
      </DialogContent>
    </Dialog>
  )
}
