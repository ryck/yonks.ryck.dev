import { HotkeysProvider, useAppHotkeyList } from "@tanstack/react-hotkeys"
import { useId } from "react"

import { Keys } from "@/components/keys"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

/**
 * The shortcuts that work on this page right now, grouped as in
 * app-hotkeys.ts, so new ones show up here on their own.
 */
export function ShortcutsDialog({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const scope = `shortcuts-${useId()}`
  const groups = new Map<string, ReturnType<typeof useAppHotkeyList>>()
  for (const item of useAppHotkeyList()) {
    const group = item.appHotkey.meta?.group
    // Left out: ones this page doesn't register, and ones switched off for
    // now, like the search with too few events to need it.
    const off = item.status === "inactive" || item.status === "disabled"
    if (!item.appHotkey.hotkey || off || !group) continue
    groups.set(group, [...(groups.get(group) ?? []), item])
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <HotkeysProvider scope={scope} exclusive>
          <DialogHeader>
            <DialogTitle>Keyboard shortcuts</DialogTitle>
            <DialogDescription>
              Two letters in a row, like N then E for a new event.
            </DialogDescription>
          </DialogHeader>
          <div className="mt-4 flex flex-col gap-5">
            {[...groups].map(([group, items]) => (
              <section key={group} className="flex flex-col gap-2">
                <h3 className="text-xs font-medium text-muted-foreground">
                  {group}
                </h3>
                <dl className="flex flex-col gap-2">
                  {items.map(({ appHotkey }) => (
                    <div
                      key={appHotkey.id}
                      className="flex items-center justify-between gap-4"
                    >
                      <dt>{appHotkey.meta?.name}</dt>
                      <dd>
                        <Keys hotkey={appHotkey.hotkey!} then />
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>
            ))}
          </div>
        </HotkeysProvider>
      </DialogContent>
    </Dialog>
  )
}
