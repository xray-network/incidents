// The catalog of Cardano incidents, built with Rspress: the pages in src/pages, the XRAY
// theme in src/theme, the site's own components in src/components. Each incident is a folder of its own,
// src/pages/<id>/: its page, index.mdx, whole in itself (frontmatter for the catalog and the header, then the report,
// its tables in popups), and any files it lists (maps, data), published as they are next to the page.

import fs from "node:fs"
import path from "node:path"
import { defineConfig } from "@rspress/core"

const PAGES = path.join(__dirname, "src", "pages")
const REPO = "https://github.com/xray-network/incidents"

/** A frontmatter field of an incident's page: its value on the line `key: value`, quoted or not. */
const field = (source: string, key: string) => {
  const value = source.match(new RegExp(`^${key}:\\s*(.+)$`, "m"))?.[1].trim() ?? ""
  return value.startsWith('"') ? JSON.parse(value) : value
}

/** Every incident, newest first, from its page's frontmatter. */
const incidents = fs
  .readdirSync(PAGES, { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && fs.existsSync(path.join(PAGES, entry.name, "index.mdx")))
  .map((entry) => {
    const source = fs.readFileSync(path.join(PAGES, entry.name, "index.mdx"), "utf8")
    return {
      text: field(source, "title"),
      link: `/${entry.name}/`,
      date: field(source, "date"),
    }
  })
  .sort((a, b) => Date.parse(b.date) - Date.parse(a.date))

// A warning at build time for an incident whose state and outcomes disagree: an incident needs a state, and one that
// is closed has nothing left owed. A draft has neither yet.
for (const entry of fs.readdirSync(PAGES, { withFileTypes: true })) {
  const file = path.join(PAGES, entry.name, "index.mdx")
  if (!entry.isDirectory() || !fs.existsSync(file)) continue
  const source = fs.readFileSync(file, "utf8")
  if (field(source, "draft") === "true") continue
  const state = field(source, "state")
  if (state !== "active" && state !== "closed")
    console.warn(`[incidents] ${entry.name}: state should be active or closed`)
  if (state === "closed" && /restitution-due/.test(field(source, "status")))
    console.warn(`[incidents] ${entry.name}: closed, but its status says restitution-due`)
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
/** An incident's date as precise as its frontmatter gives it: a year, a month ("Dec 2023") or a day. */
const day = (iso: string) => {
  if (/^\d{4}$/.test(iso)) return iso
  if (/^\d{4}-\d{2}$/.test(iso)) return `${MONTHS[Number(iso.slice(5, 7)) - 1]} ${iso.slice(0, 4)}`
  const d = new Date(/^\d{4}-\d{2}-\d{2}$/.test(iso) ? `${iso}T00:00:00Z` : iso)
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`
}

/** The menu: Home and Contribute, then every incident, newest first, each a plain link (a folder of its own would make it a group).
 * Its date goes in `context`, which Rspress writes on the link as data-context; theme/styles.css shows it, small,
 * above the title. */
const sidebar = [
  { text: "Home", link: "/" },
  { text: "Contribute", link: "/contribute" },
  ...incidents.map(({ text, link, date }) => ({ text, link, context: day(date) })),
]

// The GitHub mark (24px grid), drawn at 18px in the text color.
const githubIcon =
  '<svg role="img" aria-label="GitHub" viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M12 .3a12 12 0 0 0-3.8 23.38c.6.12.82-.26.82-.57v-2.04c-3.34.73-4.04-1.6-4.04-1.6-.55-1.4-1.34-1.77-1.34-1.77-1.08-.74.09-.73.09-.73 1.2.09 1.84 1.24 1.84 1.24 1.07 1.83 2.8 1.3 3.5 1 .1-.78.42-1.3.76-1.6-2.67-.3-5.47-1.34-5.47-5.94 0-1.3.47-2.38 1.24-3.22-.14-.3-.54-1.52.1-3.18 0 0 1-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.28-1.55 3.29-1.23 3.29-1.23.64 1.66.24 2.88.12 3.18a4.65 4.65 0 0 1 1.23 3.22c0 4.61-2.8 5.63-5.48 5.92.42.36.81 1.1.81 2.22v3.29c0 .32.21.7.82.57A12 12 0 0 0 12 .3"/></svg>'

export default defineConfig({
  root: PAGES,
  outDir: "build/incidents",
  base: "/incidents/",
  themeDir: path.join(__dirname, "src", "theme"),
  title: "Cardano incidents",
  description:
    "Every security incident in the Cardano ecosystem, written down and open to check: what happened, at which project, who was affected and whether it was made right.",
  lang: "en",
  siteOrigin: "https://wiki.xraynetwork.io",
  icon: "/favicon.svg",
  // The XRAY wordmark in each theme's text color with its orange ray, then the product name (src/theme/NavTitle.tsx).
  logo: { light: "/xray-logo-light.svg", dark: "/xray-logo-dark.svg" },
  logoText: "Incidents",
  // The incident pages' own styles (src/components), on top of the XRAY theme.
  globalStyles: path.join(__dirname, "src", "components", "incidents.css"),
  // No Markdown copies of the pages or llms.txt: each incident's page and its files say it all.
  llms: false,
  // The edit link's and the outline's labels (Rspress's types ask for Chinese too; the site is English only).
  i18nSource: {
    editLinkText: { en: "Edit on GitHub", zh: "Edit on GitHub" },
    outlineTitle: { en: "On this page", zh: "On this page" },
  },
  head: [
    ["link", { rel: "icon", href: "/incidents/favicon.png", type: "image/png" }],
    ["link", { rel: "apple-touch-icon", href: "/incidents/apple-touch-icon.png" }],
    ["meta", { name: "theme-color", content: "#000000" }],
  ],
  route: {
    cleanUrls: true,
  },
  markdown: {
    link: { checkDeadLinks: true },
  },
  themeConfig: {
    // Dark by default, with the switch in the bar.
    darkMode: "dark",
    // Off: the theme switch is the theme's own (src/theme/SwitchAppearance.tsx) and draws the brand's ray instead.
    enableAppearanceAnimation: false,
    nav: [
      {
        text: "Back to Wiki",
        link: "https://wiki.xraynetwork.io/",
        icon: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 5-7 7 7 7M5 12h14"/></svg>',
        position: "left",
      },
    ],
    socialLinks: [{ icon: { svg: githubIcon }, mode: "link", content: REPO }],
    sidebar: { "/": sidebar },
    fallbackHeadingTitle: false,
    editLink: {
      docRepoBaseUrl: `${REPO}/edit/main/src/pages`,
    },
    enableScrollToTop: true,
  },
  builderConfig: {
    output: {
      // Each incident's files, next to its page: /incidents/<id>/incident.json, /incidents/<id>/<map>.html.
      copy: [
        { from: "*/*", context: PAGES, to: "[path][name][ext]", globOptions: { ignore: ["**/*.mdx", "**/public/**"] } },
      ],
    },
  },
})
