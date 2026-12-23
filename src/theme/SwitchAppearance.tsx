import { useContext } from "react"
import { ThemeContext } from "@rspress/core/runtime"
import { IconMoon, IconSun, SvgWrapper } from "@rspress/core/theme"

// Rspress also renders this control inside a menu button at intermediate widths.
export function SwitchAppearance({ onClick }: { onClick?: () => void }) {
  const { theme, setTheme } = useContext(ThemeContext)
  const next = theme === "dark" ? "light" : "dark"
  const toggle = () => {
    setTheme?.(next)
    onClick?.()
  }

  return (
    <div
      role="button"
      tabIndex={0}
      className="rp-switch-appearance"
      aria-label={next === "light" ? "Light theme" : "Dark theme"}
      onClick={toggle}
      onKeyDown={(event) => {
        if (event.key !== "Enter" && event.key !== " ") return
        event.preventDefault()
        event.stopPropagation()
        toggle()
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
