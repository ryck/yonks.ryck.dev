import { addons } from "storybook/manager-api"
import { create } from "storybook/theming"

// Storybook's own UI in the site's dark theme, branded like its header: "yonks"
// in mono, in amber.
const brandTitle = `<span style="font:500 14px/1 'JetBrains Mono',ui-monospace,monospace;color:#d08700">yonks</span>`

addons.setConfig({
  theme: create({
    base: "dark",
    brandTitle,
    brandUrl: "https://yonks.ryck.dev",
    brandTarget: "_blank",
    // Surfaces and accent from src/styles/globals.css (dark theme)
    colorPrimary: "#d08700",
    colorSecondary: "#d08700",
    appBg: "#0a0a0a",
    appContentBg: "#0a0a0a",
    appPreviewBg: "#0a0a0a",
    appBorderColor: "rgba(255, 255, 255, 0.1)",
    barBg: "#171717",
    barSelectedColor: "#d08700",
    fontBase: "'Inter Variable', Inter, system-ui, sans-serif",
    fontCode: "'JetBrains Mono', ui-monospace, monospace",
  }),
})
