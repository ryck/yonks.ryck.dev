import { useFormatForDisplay } from "@tanstack/react-hotkeys"
import { Fragment } from "react"

import { Kbd, KbdGroup } from "@/components/ui/kbd"
import { cn } from "cn"

type Hotkey = Parameters<ReturnType<typeof useFormatForDisplay>>[0]

/**
 * A shortcut as keys, one box each, so they line up down a list. A sequence
 * puts `then` between its steps, if asked: N then E.
 */
export function Keys({
  hotkey,
  then = false,
  className,
}: {
  hotkey: Hotkey | readonly Hotkey[]
  then?: boolean
  className?: string
}) {
  const format = useFormatForDisplay()
  const steps = (Array.isArray(hotkey) ? hotkey : [hotkey]) as Hotkey[]
  return (
    <KbdGroup className={className}>
      {steps.map((key, index) => (
        // A sequence's steps can repeat (E then E): their place is their key.
        // oxlint-disable-next-line react/no-array-index-key
        <Fragment key={index}>
          {then && index > 0 && (
            <span className="text-xs text-muted-foreground">then</span>
          )}
          <Kbd className={cn(!then && "min-w-5")}>{format(key)}</Kbd>
        </Fragment>
      ))}
    </KbdGroup>
  )
}
