import { Link } from "@tanstack/react-router"

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { site } from "@/lib/site"

import { ThemeToggle } from "./theme-toggle"
import { Wordmark } from "./wordmark"

export function SiteHeader() {
  return (
    // Translucent + blurred rather than opaque, so content scrolling underneath
    // stays legible as motion instead of vanishing at a hard edge. The `/85`
    // fallback applies where `backdrop-filter` is unsupported, where a more
    // transparent bar would leave the nav unreadable.
    <header className="sticky top-0 z-50 border-b border-border bg-background/85 backdrop-blur supports-[backdrop-filter]:bg-background/65">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
        {/* An h-app, for microformats: the site's name, address and logo. */}
        <div className="h-app">
          {/* The word, defined, for anyone who hasn't heard it. */}
          <Tooltip>
            <TooltipTrigger
              render={
                <Link
                  to="/"
                  className="u-url p-name flex items-center text-sm text-foreground"
                />
              }
            >
              <Wordmark />
            </TooltipTrigger>
            <TooltipContent side="bottom" align="start" className="block">
              <span className="font-mono font-semibold">yonks</span>{" "}
              <span className="opacity-70">/jɒŋks/ · informal, British</span>
              <span className="mt-1 block">
                A very long time: “I haven’t seen them for yonks.”
              </span>
            </TooltipContent>
          </Tooltip>
          <data className="u-logo" value={`${site.url}/favicon.svg`} />
        </div>

        {/*
          Text links rather than ghost buttons, styled as on ryck.dev: these
          navigate, and the current page is marked by a line of the accent.
          It also drops the `nativeButton={false}` dance Base UI needs to
          render a Button as an anchor.
        */}
        <nav className="flex items-center gap-3 font-mono text-xs text-muted-foreground max-[359px]:gap-1.5 sm:gap-6 sm:text-sm">
          <ThemeToggle />
        </nav>
      </div>
    </header>
  )
}
