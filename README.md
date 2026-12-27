# yonks.ryck.dev

A web version of [Yonks](https://yonks.app), the day counter: add events with an emoji, a colour and a unit, and see how long it has been since each one, or how long until it comes round.

- Past dates count up (`← since`), future dates count down (`until →`).
- Units: minutes, hours, days, weeks, months, years, or combined (`2 years, 3 months, 5 days`).
- One-tap suggestions, on `/suggestions` and in the empty state: Christmas, New Year, Easter, the Moon landing and more.
- Colours: nine presets, or any colour you pick, made into a gradient that keeps white text readable.
- Everything is kept in `localStorage`: it stays in your browser between visits, and nothing leaves it. Export saves the events to a JSON file, and Import reads one back, to move them to another browser.
- Add an upcoming event to your calendar (an `.ics` file), or copy a link that offers an event to whoever opens it. The event rides in the link's `#add=…` fragment, which never reaches a server.
- Installable, and works offline once visited (`public/sw.js`).
- Search-friendly: a sitemap, canonical links, JSON-LD, and microformats (`h-event` on each card, `h-app` for the site).

Built like the other ryck.dev project sites ([dotfiles](https://dotfiles.ryck.dev), [trmnl-x](https://trmnl-x.ryck.dev)): TanStack Start prerendered to static HTML, Tailwind v4 and shadcn/ui (`base-nova`), deployed on Vercel. The emoji, time and colour pickers are [reUI](https://reui.io)'s `c-emoji-picker-1`, `c-time-picker-1` and `c-color-picker-1`.

## Development

```sh
pnpm install
pnpm dev        # https://yonks.localhost
pnpm build      # static site in dist/client
pnpm preview
```

The dev URL comes from [portless](https://portless.sh). `PORTLESS=0 pnpm dev` skips it and uses Vite's own port.

Checks (also run in CI): `pnpm lint`, `pnpm format:check`, `pnpm typecheck`, `pnpm test`.

## Share images

`public/og.gif` (and `og.mp4` beside it, for Telegram) is a seamless loop: the headline alone, three event cards rising in, then the same in reverse; `og.png` is the finished card. They and the PNG icons are rendered from `scripts/og-image.html` by `scripts/images.mjs` (needs Playwright's Chromium and ffmpeg). Re-run after changing the card design or the mark:

```sh
pnpm build && pnpm images
```

## Where things are

- `src/lib/duration.ts`: the counting, calendar-correct for months and years.
- `src/lib/store.ts`: the `localStorage` store, synced across tabs; `src/lib/events.ts` the event type and its validation.
- `src/lib/colors.ts`: the card gradients.
- `src/lib/backup.ts`, `src/lib/ics.ts`, `src/lib/share.ts`: export/import, calendar files and share links.
- `src/lib/seo.ts`: per-page head tags and JSON-LD.
- `src/data/suggestions.ts`: the suggested events, with dates worked out from today.
- `src/components/yonks/`: the card, the add/edit dialog (with its live preview) and the suggestions card, shared by the empty state and `/suggestions`.
