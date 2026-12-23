// The site's theme: Rspress's own in the XRAY layout (src/theme: the top bar, the logo
// with the product name, the menu, the outline, the theme switch), the footer under every page, and the components the
// incident pages import from "@theme" (src/components), so a page needs no path to them.

import "./theme.css"
import { createElement, forwardRef, useEffect } from "react"
import { usePageData } from "@rspress/core/runtime"
import { Layout as BasicLayout, Link as DefaultLink, type LinkProps } from "@rspress/core/theme-original"
import { NavTitle } from "./NavTitle"
import { Footer } from "../components/Footer"

// The wiki homepage runs its own router. Return to it in the current tab.
export const Link = forwardRef<HTMLAnchorElement, LinkProps>((props, ref) => (
  <DefaultLink {...props} ref={ref} {...(props.href === "https://wiki.xraynetwork.io/" ? { target: "_self" } : {})} />
))
Link.displayName = "Link"

/** On a page with the menu and the outline, the footer goes under the page's own column: after the whole layout, it
 * would end the layout early and push the sticky menu and outline up under the bar at the bottom of the page. */
function Layout() {
  const { page } = usePageData()
  const doc = page.pageType === "doc"

  useEffect(() => {
    const root = document.documentElement
    const update = () => root.toggleAttribute("data-nav-scrolled", window.scrollY > 8)
    update()
    window.addEventListener("scroll", update, { passive: true })
    return () => {
      window.removeEventListener("scroll", update)
      root.removeAttribute("data-nav-scrolled")
    }
  }, [])

  return (
    <BasicLayout
      navTitle={<NavTitle />}
      afterDocFooter={doc ? <Footer inDoc /> : undefined}
      bottom={doc ? undefined : <Footer />}
    />
  )
}

export { Layout }
export { Sidebar } from "./Sidebar"
export * from "@rspress/core/theme-original"

// The theme switch's sun and moon (Rspress's SwitchAppearance takes IconSun and IconMoon from this
// theme): the XRAY/Design kit's outline icons, Heroicons v2.2.0 (MIT, Copyright (c) Tailwind Labs, Inc.).
const outlineIcon = (body: string) => {
  const Icon = ({ className }: { className?: string }) =>
    createElement("svg", {
      className,
      viewBox: "0 0 24 24",
      width: 20,
      height: 20,
      fill: "none",
      stroke: "currentColor",
      strokeWidth: 1.5,
      strokeLinecap: "round",
      strokeLinejoin: "round",
      "aria-hidden": true,
      dangerouslySetInnerHTML: { __html: body },
    })
  return Icon
}
export const IconSun = outlineIcon(
  '<path d="M12 3v2.25m6.364.386-1.591 1.591M21 12h-2.25m-.386 6.364-1.591-1.591M12 18.75V21m-4.773-4.227-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0Z"/>'
)
export const IconMoon = outlineIcon(
  '<path d="M21.752 15.002A9.72 9.72 0 0 1 18 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 0 0 3 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 0 0 9.002-5.998Z"/>'
)
// The theme switch with the brand's ray in place of Rspress's circle.
export { SwitchAppearance } from "./SwitchAppearance"

// What the incident pages use.
export { IncidentHeader, Ask } from "../components/IncidentHeader"
export { Arrow } from "../components/Arrow"
export { Files } from "../components/Files"
export { Bounty } from "../components/Bounty"
export { Agreement } from "../components/Agreement"
export { Popup } from "../components/Popup"
export { Status } from "../components/Status"
export { Home } from "../components/Home"
