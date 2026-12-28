import { codeClass } from "@/lib/code"
import { parseInline } from "@/lib/inline"
import { textLink } from "@/lib/link"
import { cn } from "cn"

/**
 * Renders `code` and [links](url) in a plain string; the rest is text. From
 * trmnl-x.ryck.dev, without its copyable commands and ✓ ✗ marks.
 */
export function InlineText({ text }: { text: string }) {
  return (
    <>
      {parseInline(text).map((part, i) => {
        const content = part.code ? (
          <code
            className={cn(
              codeClass,
              // The link's own hairline vanishes against the code chip, which
              // left linked code looking like plain code.
              part.href &&
                "underline decoration-muted-foreground underline-offset-2"
            )}
          >
            {part.text}
          </code>
        ) : (
          part.text
        )
        // A line's parts never move, so their place is their key.
        return part.href ? (
          // oxlint-disable-next-line react/no-array-index-key
          <a key={i} href={part.href} className={textLink}>
            {content}
          </a>
        ) : (
          // oxlint-disable-next-line react/no-array-index-key
          <span key={i}>{content}</span>
        )
      })}
    </>
  )
}
