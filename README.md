# yonks.ryck.dev

A web version of [Yonks](https://yonks.app), the day counter: add events with an emoji, a colour and a unit, and see how long it has been since each one, or how long until it comes round.

- Past dates count up (`← since`), future dates count down (`until →`).
- Units: minutes, hours, days, weeks, months, years, or combined (`2 years, 3 months, 5 days`).
- One-tap suggestions: Christmas, New Year, Easter, the Moon landing and more.
- Everything is kept in `sessionStorage`: it lasts as long as the tab, and nothing leaves the browser.

Built like the other ryck.dev project sites ([dotfiles](https://dotfiles.ryck.dev), [trmnl-x](https://trmnl-x.ryck.dev)): TanStack Start prerendered to static HTML, Tailwind v4 and shadcn/ui (`base-nova`), deployed on Vercel. The emoji picker is [Frimousse](https://frimousse.liveblocks.app).

## Development

```sh
pnpm install
pnpm dev        # https://yonks.localhost
pnpm build      # static site in dist/client
pnpm preview
```

The dev URL comes from [portless](https://portless.sh). `PORTLESS=0 pnpm dev` skips it and uses Vite's own port.

Checks (also run in CI): `pnpm lint`, `pnpm format:check`, `pnpm typecheck`, `pnpm test`.

## Where things are

- `src/lib/duration.ts`: the counting, calendar-correct for months and years.
- `src/lib/store.ts`: the `sessionStorage` store; `src/lib/events.ts` the event type and its validation.
- `src/lib/colors.ts`: the card gradients.
- `src/data/suggestions.ts`: the suggested events, with dates worked out from today.
- `src/components/yonks/`: the card, the add/edit dialog (with its live preview) and the suggestions.
