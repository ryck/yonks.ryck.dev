import { MotionConfig } from "motion/react"
import { HeadContent, Scripts, createRootRoute } from "@tanstack/react-router"
import { Analytics } from "@vercel/analytics/react"

import appCss from "@/styles/globals.css?url"

import { NotFound, notFoundMeta } from "@/components/not-found"
import { KeyboardShortcutsProvider } from "@/components/keyboard-shortcuts"
import { Toaster } from "@/components/ui/sonner"
import { themeScript } from "@/components/theme-toggle"
import { SITE_DESCRIPTION, SITE_TITLE } from "@/lib/seo"
import { site } from "@/lib/site"
import { hasEventsScript } from "@/lib/store"

const SW_SCRIPT = `if("serviceWorker"in navigator)addEventListener("load",function(){navigator.serviceWorker.register("/sw.js")})`

export const Route = createRootRoute({
  head: ({ matches }) => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      // Fallbacks for a page with no head of its own, the 404; a route's
      // seo() replaces them.
      { title: SITE_TITLE },
      { name: "description", content: SITE_DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: site.name },
      { name: "twitter:card", content: "summary_large_image" },
      // Animated: the event cards rise into place
      { property: "og:image", content: `${site.url}/og.gif` },
      { property: "og:image:type", content: "image/gif" },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { name: "twitter:image", content: `${site.url}/og.gif` },
      // The same, as a video: Telegram shows only a GIF's first frame
      { property: "og:video", content: `${site.url}/og.mp4` },
      { property: "og:video:type", content: "video/mp4" },
      { property: "og:video:width", content: "1200" },
      { property: "og:video:height", content: "630" },
      { name: "theme-color", content: "#0a0a0a" },
      // Nothing but the root matched: the address is missing. Later
      // entries win, so this replaces the title
      ...(matches.length === 1 ? notFoundMeta : []),
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
      { rel: "manifest", href: "/manifest.json" },
    ],
  }),
  notFoundComponent: NotFound,
  shellComponent: RootDocument,
})

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script dangerouslySetInnerHTML={{ __html: hasEventsScript }} />
        {/* Offline once visited (public/sw.js); never in dev, where it would
            cache the dev server's modules. */}
        {import.meta.env.PROD && (
          <script dangerouslySetInnerHTML={{ __html: SW_SCRIPT }} />
        )}
      </head>
      <body>
        {/* Motion steps back for anyone who asks the system for less of it. */}
        <KeyboardShortcutsProvider>
          <MotionConfig reducedMotion="user">{children}</MotionConfig>
        </KeyboardShortcutsProvider>
        <Toaster position="bottom-center" />
        <Analytics />
        <Scripts />
      </body>
    </html>
  )
}
