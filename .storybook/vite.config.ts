import { fileURLToPath } from "node:url"

import tailwindcss from "@tailwindcss/vite"
import viteReact from "@vitejs/plugin-react"
import { defineConfig } from "vite"

import { emojibaseData } from "../vite/emojibase-data.ts"

// What stories need from the site's Vite setup (vite.config.ts): its imports
// and styles. TanStack Start's prerendering and routes only work in the full
// app. Used by Storybook (main.ts) and the story tests (vitest.config.ts).
export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("../src", import.meta.url)) },
  },
  plugins: [tailwindcss(), viteReact(), emojibaseData()],
})
