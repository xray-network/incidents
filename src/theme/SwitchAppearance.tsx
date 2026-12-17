import { useContext, type KeyboardEvent, type MouseEvent } from "react"
import { flushSync } from "react-dom"
import { ThemeContext } from "@rspress/core/runtime"
import { IconMoon, IconSun, SvgWrapper } from "@rspress/core/theme"

// The theme switch, as on the homepage and the brand page:
// the new theme comes in as the ray. It leaves the switch with its tip there and widens down to the bottom left, along the page's flow, until it covers the
// window. The ray's four corners in the logo's units, and its tip, which stays on the switch.
const RAY = [
  [568, 94.06],
  [648, 94.06],
  [732.6, -51.94],
  [726.6, -51.94],
] as const
const TIP = [711, -30] as const
const rayAt = (x: number, y: number, k: number) =>
  `polygon(${RAY.map(([px, py]) => `${(x + k * (px - TIP[0])).toFixed(1)}px ${(y + k * (py - TIP[1])).toFixed(1)}px`).join(",")})`
/** Whether the ray, grown k times about the switch, covers the whole window. */
const covers = (x: number, y: number, k: number) => {
  const q = RAY.map(([px, py]) => [x + k * (px - TIP[0]), y + k * (py - TIP[1])])
  return [
    [0, 0],
    [innerWidth, 0],
    [0, innerHeight],
    [innerWidth, innerHeight],
  ].every(([cx, cy]) =>
    q.every(([ax, ay], i) => {
      const [bx, by] = q[(i + 1) % 4]
      return (bx - ax) * (cy - ay) - (by - ay) * (cx - ax) <= 0
    })
  )
}

/**
 * Rspress's theme switch (the top bar, and the menu on narrow screens) with the ray in place of its circle. Rspress
 * keeps the choice and applies it; this only draws the change. Without view transitions, or with reduced motion, the
 * theme just swaps. A div acting as a button, not a <button>: on middle widths Rspress puts its menu, this switch
 * included, inside the menu's own <button>. Styles: theme.css, "Theme switch".
 */
export function SwitchAppearance({ onClick }: { onClick?: () => void }) {
  const { theme, setTheme = () => {} } = useContext(ThemeContext)

  const toggle = (event: MouseEvent<HTMLElement> | KeyboardEvent<HTMLElement>) => {
    const next = theme === "dark" ? "light" : "dark"
    const apply = () => {
      setTheme(next)
      onClick?.()
    }
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (typeof document.startViewTransition !== "function" || calm) return apply()

    const r = event.currentTarget.getBoundingClientRect()
    const x = r.left + r.width / 2
    const y = r.top + r.height / 2
    let k = 1
    while (!covers(x, y, k)) k *= 1.25

    // The page's own view transition name (Rspress's .rspress-doc) would split the page out of the root snapshot.
    const root = document.documentElement
    root.classList.add("rp-appearance-transition")
    const transition = document.startViewTransition(() => flushSync(apply))
    transition.ready.then(() => {
      root.animate(
        { clipPath: [rayAt(x, y, 0), rayAt(x, y, (innerHeight * 0.9) / 146), rayAt(x, y, k)], offset: [0, 0.42, 1] },
        { duration: 960, easing: "cubic-bezier(.7, 0, .2, 1)", pseudoElement: "::view-transition-new(root)" }
      )
    })
    transition.finished.finally(() => root.classList.remove("rp-appearance-transition"))
  }

  return (
    <div
      role="button"
      tabIndex={0}
      className="rp-switch-appearance"
      aria-label={theme === "dark" ? "Light theme" : "Dark theme"}
      onClick={toggle}
      onKeyDown={(event) => {
        if (event.key !== "Enter" && event.key !== " ") return
        event.preventDefault()
        event.stopPropagation()
        toggle(event)
      }}
    >
      <SvgWrapper
        className="rp-switch-appearance__icon rp-switch-appearance__icon--sun"
        icon={IconSun}
        fill="currentColor"
      />
      <SvgWrapper
        className="rp-switch-appearance__icon rp-switch-appearance__icon--moon"
        icon={IconMoon}
        fill="currentColor"
      />
    </div>
  )
}
