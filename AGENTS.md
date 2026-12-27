# Agents guidelines

Web version of the Yonks day counter (https://yonks.app), served at https://yonks.ryck.dev.

- Stack: TanStack Start (prerendered, static `dist/client`), React 19, Tailwind v4, shadcn/ui `base-nova` on Base UI. pnpm.
- Keep the chrome in step with the sibling sites (dotfiles.ryck.dev, trmnl-x.ryck.dev, shadcn-family-tree, rtk-query-devtools): `src/lib/link.ts`, `src/components/theme-toggle.tsx`, `site-header.tsx`, `site-footer.tsx` and the palette in `src/styles/globals.css`.
- Events live only in `sessionStorage` (`src/lib/store.ts`); no server, no network calls for data. The prerendered HTML cannot know them, so `useEvents()` is `null` until hydration: render nothing that depends on them, or on the current time, before then.
- `src/components/ui/emoji-picker.tsx` is Frimousse's shadcn registry component, written by hand because the registry was unreachable; replace it with `pnpm dlx shadcn add https://frimousse.liveblocks.app/r/emoji-picker` if it ever needs updating.
- Navigating elements are links: use `buttonVariants` on `<Link>`/`<a>`, or `Button` with `nativeButton={false}` and `render`.
- Before committing: `pnpm lint && pnpm format:check && pnpm typecheck && pnpm test && pnpm build`.
- Conventional Commits (`feat:`, `fix:`, `docs:`, `chore:`). No AI attribution lines in commits or PRs.
