import { MarkIcon } from "./mark-icon"
import { site } from "@/lib/site"

/** `yonks`, all in amber. */
export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={className}>
      <MarkIcon className="mr-2 inline size-4 align-[-2px]" />
      {/* Just the mark on phones, to leave room for the nav. The
          name stays for screen readers. */}
      <span className="max-[479px]:sr-only">
        <span className="font-mono text-primary">{site.name}</span>
      </span>
    </span>
  )
}
