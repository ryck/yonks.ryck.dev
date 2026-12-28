import { readFileSync } from "node:fs"
import type { ServerResponse } from "node:http"
import { join } from "node:path"
import { fileURLToPath } from "node:url"

import type { Plugin } from "vite"

/**
 * The emoji picker's data, served from the site rather than jsDelivr: no
 * visitor's browser asks a third party for anything, the picker works offline,
 * and the tests don't depend on a CDN being up.
 *
 * The files come from the `emojibase-data` package, pinned in package.json,
 * so updating them is `pnpm add -D -E emojibase-data@<version>`. They're
 * served under that version, which the picker is given as its `dataUrl`
 * (`import.meta.env.EMOJIBASE_URL`), so browsers can cache each one for good.
 */
const ROOT = fileURLToPath(
  new URL("../node_modules/emojibase-data/", import.meta.url)
)

/** What the picker loads: English, with GitHub's shortcodes (its default). */
export const EMOJIBASE_FILES = [
  "en/data.json",
  "en/messages.json",
  "en/shortcodes/github.json",
] as const

const { version } = JSON.parse(
  readFileSync(join(ROOT, "package.json"), "utf8")
) as {
  version: string
}

/** Where the files are served: `/emojibase/17.0.0`. */
export const EMOJIBASE_URL = `/emojibase/${version}`

const read = (file: string) => readFileSync(join(ROOT, file))

export function emojibaseData(): Plugin {
  return {
    name: "yonks:emojibase-data",
    config: () => ({
      define: {
        "import.meta.env.EMOJIBASE_URL": JSON.stringify(EMOJIBASE_URL),
      },
    }),
    // `pnpm dev` and Storybook serve them straight from the package.
    configureServer(server) {
      server.middlewares.use(
        EMOJIBASE_URL,
        (request, response: ServerResponse, next) => {
          const file = request.url?.split("?")[0].slice(1)
          if (
            !EMOJIBASE_FILES.includes(file as (typeof EMOJIBASE_FILES)[number])
          ) {
            return next()
          }
          response.setHeader("Content-Type", "application/json")
          response.end(read(file!))
        }
      )
    },
    // The build copies them in beside the site's other files.
    generateBundle() {
      if (this.environment.name !== "client") return
      for (const file of EMOJIBASE_FILES) {
        this.emitFile({
          type: "asset",
          fileName: `${EMOJIBASE_URL.slice(1)}/${file}`,
          source: read(file),
        })
      }
    },
  }
}
