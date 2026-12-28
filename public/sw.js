// yonks' service worker: the site works offline once it has been visited.
// The events never pass through here; they live in localStorage.
// Stamped per build (vite.config.ts, stampServiceWorker): a new build gets a
// new cache, and `activate` clears the old one.
const CACHE = "yonks-__BUILD__"

// Every page, so each works offline even if only another was visited.
const PAGES = ["/", "/suggestions"]
// The emoji picker's data (vite/emojibase-data.ts), listed by the build.
const EMOJI_DATA = ["__EMOJIBASE_FILES__"]
const STATIC = [
  "/favicon.svg",
  "/manifest.json",
  "/icon-192.png",
  ...EMOJI_DATA,
]
// "/assets/x.js" in HTML and CSS, "assets/x.js" in the bundler's preload map.
const ASSET = /["'`(]\/?(assets\/[^"'`\s)]+)/g
// A chunk's imports of its siblings, lazy ones included: `./measure-B3x.js`.
const SIBLING = /["'`]\.\/([\w-]+\.js)["'`]/g

/** Fetches `path`, caches it, and returns the /assets/ paths its text names. */
async function cacheAndScan(cache, path) {
  const response = await fetch(path, { cache: "no-cache" })
  if (!response.ok) return []
  await cache.put(path, response.clone())
  const text = await response.text()
  return [
    ...[...text.matchAll(ASSET)].map(([, asset]) => `/${asset}`),
    ...[...text.matchAll(SIBLING)].map(([, file]) => `/assets/${file}`),
  ]
}

/**
 * Caches the pages and everything they load: the scripts and styles their
 * HTML names, and, following those, the fonts and the chunks loaded later.
 */
async function precache() {
  const cache = await caches.open(CACHE)
  const seen = new Set()
  let next = PAGES
  while (next.length > 0) {
    for (const path of next) seen.add(path)
    // One round per level of the graph, fetched in parallel within it.
    // oxlint-disable-next-line no-await-in-loop
    const found = await Promise.all(next.map((p) => cacheAndScan(cache, p)))
    next = [...new Set(found.flat())].filter((path) => !seen.has(path))
  }
  await cache.addAll(STATIC)
}

self.addEventListener("install", (event) => {
  event.waitUntil(precache().then(() => self.skipWaiting()))
})

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys()
      await Promise.all(
        keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))
      )
      await self.clients.claim()
    })()
  )
})

self.addEventListener("fetch", (event) => {
  const { request } = event
  const url = new URL(request.url)
  if (request.method !== "GET" || url.origin !== self.location.origin) return
  if (url.pathname.startsWith("/_vercel/")) return

  // Pages: the network first, so a deploy shows at once; the cache offline.
  if (request.mode === "navigate") {
    event.respondWith(
      (async () => {
        const cache = await caches.open(CACHE)
        try {
          const response = await fetch(request)
          if (response.ok) cache.put(request, response.clone())
          return response
        } catch {
          return (
            (await cache.match(request, {
              ignoreSearch: true,
              ignoreVary: true,
            })) ??
            (await cache.match("/", { ignoreVary: true })) ??
            Response.error()
          )
        }
      })()
    )
    return
  }

  // Everything else (hashed assets, fonts, icons): the cache first.
  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE)
      // ignoreVary: scripts and fonts ask with an Origin header, the
      // precache didn't, and a "Vary: Origin" would keep them apart.
      const cached = await cache.match(request, { ignoreVary: true })
      if (cached) return cached
      const response = await fetch(request)
      if (response.ok) cache.put(request, response.clone())
      return response
    })()
  )
})
