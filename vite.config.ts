import { fileURLToPath } from "node:url"

import { createHash } from "node:crypto"
import { existsSync, readFileSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { type Plugin, defineConfig } from "vite"
import { tanstackStart } from "@tanstack/react-start/plugin/vite"
import viteReact from "@vitejs/plugin-react"
import tailwindcss from "@tailwindcss/vite"

import { RENDER_404 } from "./src/lib/render-404.ts"

import {
  EMOJIBASE_FILES,
  EMOJIBASE_URL,
  emojibaseData,
} from "./vite/emojibase-data.ts"

/**
 * Names the service worker's cache after the build: `__BUILD__` in sw.js
 * becomes a hash of the client bundle's file names, which carry content
 * hashes. Same code, same cache; new code, a new cache, and sw.js changes, so
 * browsers install the new worker and it clears the old cache. The emoji
 * picker's data goes in its precache too, so the picker works offline.
 */
function stampServiceWorker(): Plugin {
  return {
    name: "yonks:stamp-service-worker",
    apply: "build",
    writeBundle(options, bundle) {
      if (this.environment.name !== "client" || !options.dir) return
      const file = join(options.dir, "sw.js")
      if (!existsSync(file)) return
      const build = createHash("sha256")
        .update(Object.keys(bundle).toSorted().join("\n"))
        .digest("hex")
        .slice(0, 10)
      const emoji = EMOJIBASE_FILES.map((f) => `${EMOJIBASE_URL}/${f}`)
      writeFileSync(
        file,
        readFileSync(file, "utf8")
          .replaceAll("__BUILD__", build)
          .replace('["__EMOJIBASE_FILES__"]', JSON.stringify(emoji))
      )
    },
  }
}

const config = defineConfig({
  // One address for the preview server. On "localhost" it listened on ::1
  // only, and prerendering (which fetches each page from it) could fail:
  // Node tries ::1 and 127.0.0.1 in turn, gives ::1 just 250ms, and a busy
  // build used that up rendering, then found nothing on 127.0.0.1. The
  // Playwright tests and screenshot script use this server too.
  preview: { host: "127.0.0.1" },
  resolve: {
    tsconfigPaths: true,
    dedupe: ["react", "react-dom"],
    // One React instance, or none of the hooks work. `use-sync-external-store`
    // is CJS-only; inlined into the server bundle, its `require("react")`
    // survives as a runtime require and loads a *second* React whose dispatcher
    // the bundled react-dom/server never sets. Base UI's store then threw on
    // every useSyncExternalStore call and React fell back to client rendering
    // (error #419). Still load-bearing under prerendering: the pages are
    // rendered through the same server renderer, just at build time rather than
    // per request. These ESM stand-ins import React normally, so the bundler
    // links them to the one copy. Most specific pattern first.
    alias: [
      {
        find: /^use-sync-external-store\/shim\/with-selector$/,
        replacement: fileURLToPath(
          new URL(
            "./src/lib/shims/use-sync-external-store-with-selector.ts",
            import.meta.url
          )
        ),
      },
      {
        find: /^use-sync-external-store\/shim$/,
        replacement: fileURLToPath(
          new URL("./src/lib/shims/use-sync-external-store.ts", import.meta.url)
        ),
      },
    ],
  },
  plugins: [
    stampServiceWorker(),
    emojibaseData(),
    tailwindcss(),
    // Prerendered to static HTML rather than server-rendered. Every route reads
    // from a TS module in src/data — there is no request-time data anywhere, so
    // a server has nothing to add. This keeps the deploy a pure static upload
    // with no serverless runtime, matching the sibling project sites.
    tanstackStart({
      prerender: { enabled: true, crawlLinks: true },
      // Listed, as no prerendered page links to them: the home page's link
      // to the suggestions shows only once there are events, which the build
      // never has, and nothing links to the colophon or the changelog.
      pages: [
        { path: "/suggestions" },
        { path: "/colophon" },
        { path: "/changelog" },
        // The 404 page, rendered at a missing address, as 404.html, which
        // Vercel serves for missing addresses: see src/server.ts
        {
          path: "/404",
          prerender: {
            outputPath: "/404.html",
            headers: { [RENDER_404]: "1" },
          },
        },
      ],
    }),
    viteReact(),
  ],
})

export default config
