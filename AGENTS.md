# Agents guidelines

Web version of the Yonks day counter (https://yonks.app), served at https://yonks.ryck.dev.

- Stack: TanStack Start (prerendered, static `dist/client`), React 19, Tailwind v4, shadcn/ui `base-nova` on Base UI. pnpm.
- Keep the chrome in step with the sibling sites (dotfiles.ryck.dev, trmnl-x.ryck.dev, shadcn-family-tree, rtk-query-devtools): `src/lib/link.ts`, `src/components/theme-toggle.tsx`, `site-header.tsx`, `site-footer.tsx` and the palette in `src/styles/globals.css`.
- Events live only in `localStorage` (`src/lib/store.ts`); no server, no network calls for data. Dates are wall-clock time with no zone (`2027-05-04T00:00:00`, `toLocalIso` in `src/lib/events.ts`), read in the browser's timezone; never store `toISOString()` for an event. Vitest and Playwright run in Pacific/Auckland and America/Los_Angeles to catch UTC slips. The prerendered HTML cannot know them, so `useEvents()` is `null` until hydration: render nothing that depends on them, or on the current time, before then. The one exception is the first-visit content (the intro and the suggestions' names, there for crawlers): it is prerendered and hides under `html[data-has-events]`, set by `hasEventsScript` in `src/lib/store.ts`, until storage has been read.
- Cards carry microformats (`h-event`, `p-name`, `dt-start`). Don't put Tailwind classes that start `h-` on them (say `h-full`): microformats parsers read those as types. Use `h-[100%]`.
- The emoji, time and colour pickers in `src/components/reui/` come from `pnpm dlx shadcn@latest add @reui/c-emoji-picker-1` (and `c-time-picker-1`, `c-color-picker-1`). Like `src/components/ui/**`, they are registry code: don't hand-edit them. Lint exemptions for them live in `.oxlintrc.json`.
- Don't link to yonks.app from the site; the README mentions it.
- `cn` is the [`cn` package](https://github.com/shadcn-ui/cn) (shadcn's drop-in for clsx + tailwind-merge), imported `from "cn"` everywhere, as the shadcn CLI writes it. There is no `src/lib/utils.ts`.
- Shortcuts live in `src/lib/app-hotkeys.ts` ([`@tanstack/react-hotkeys`](https://tanstack.com/hotkeys), as on ryck.dev): two-letter sequences are an action's initials (N then E). The shortcuts dialog, the command palette and tooltips read them from there; dialogs wrap their content in an exclusive `HotkeysProvider` scope.
- Navigating elements are links: use `buttonVariants` on `<Link>`/`<a>`, or `Button` with `nativeButton={false}` and `render`.
- Before committing: `pnpm lint && pnpm format:check && pnpm typecheck && pnpm test && pnpm build && pnpm test:stories && pnpm test:e2e` (Playwright, against the build in `tests/e2e/`; every test fails on a page or console error, and `a11y.spec.ts` runs axe).
- Tests and stories find elements by role and accessible name (`getByRole`, `getByLabelText`), as a screen reader would; where nothing fits, add a `data-testid`. Never by class, tag or a library's data attributes: those change with the styling.
- Storybook (`pnpm storybook`, on port 6007: 6006 is the sibling sites'), set up as on ryck.dev: stories sit beside their component (`*.stories.tsx`), and `pnpm test:stories` runs each in Chromium with an axe check. A layout bug gets a story whose `play` step fails if it comes back.
- Conventional Commits (`feat:`, `fix:`, `docs:`, `chore:`). No AI attribution lines in commits or PRs.
