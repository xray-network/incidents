import type { SidebarData } from "@rspress/core"
import { useLocation, useSidebarDynamic } from "@rspress/core/runtime"
import { SidebarList } from "@rspress/core/theme-original"
import { useEffect, useRef, useState } from "react"

// Match words across the section and page names. Keep the unfiltered groups intact.
function filterPages(pages: SidebarData, words: string[], parent = ""): SidebarData {
  const matches: SidebarData = []
  for (const page of pages) {
    if (!("text" in page)) continue
    const name = parent + " " + (page.text + " " + (page.context ?? "")).toLowerCase()
    if ("items" in page) {
      const items = filterPages(page.items, words, name)
      if (items.length) matches.push({ ...page, items, collapsed: false })
    } else if (words.every((word) => name.includes(word))) {
      matches.push(page)
    }
  }
  return matches
}

// Rspress addresses group toggles by index, so each filtered list owns its state.
function FilteredPages({ pages, query }: { pages: SidebarData; query: string }) {
  const [results, setResults] = useState(() => filterPages(pages, query.split(/\s+/)))
  return results.length
    ? <SidebarList sidebarData={results} setSidebarData={setResults} />
    : <p className="wiki-sidebar-empty" role="status">No matching pages.</p>
}

export function Sidebar() {
  const [pages, setPages] = useSidebarDynamic()
  const { pathname } = useLocation()
  const [query, setQuery] = useState("")
  const input = useRef<HTMLInputElement>(null)
  const filter = query.trim().toLowerCase()

  useEffect(() => setQuery(""), [pathname])

  useEffect(() => {
    const focusFilter = (event: KeyboardEvent) => {
      if (event.key !== "/" || event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || event.isComposing) return
      if (event.target instanceof Element && event.target.closest("input, textarea, select, [contenteditable]")) return
      const field = input.current
      if (!field || field.getBoundingClientRect().right <= 0 || getComputedStyle(field).visibility === "hidden") return
      event.preventDefault()
      field.focus()
      field.select()
    }
    document.addEventListener("keydown", focusFilter)
    return () => document.removeEventListener("keydown", focusFilter)
  }, [])

  function clearFilter() {
    setQuery("")
    input.current?.focus()
  }

  return (
    <>
      <a className="wiki-sidebar-back" href="https://wiki.xraynetwork.io/">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="3.75" y="3.75" width="6.75" height="6.75" rx="2.25" />
          <rect x="13.5" y="3.75" width="6.75" height="6.75" rx="2.25" />
          <rect x="3.75" y="13.5" width="6.75" height="6.75" rx="2.25" />
          <rect x="13.5" y="13.5" width="6.75" height="6.75" rx="2.25" />
        </svg>
        Go to XRAY/Wiki
      </a>
      <div className="wiki-sidebar-filter" role="search" aria-label="Wiki menu">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="10.5" cy="10.5" r="7.5" />
          <path d="M16 16l5 5" />
        </svg>
        <input
          ref={input}
          type="text"
          aria-label="Filter pages"
          placeholder="Filter pages"
          autoComplete="off"
          spellCheck={false}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Escape" && query) {
              event.stopPropagation()
              clearFilter()
            }
          }}
        />
        {query ? (
          <button type="button" aria-label="Clear filter" onClick={clearFilter}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M6 18 18 6" /></svg>
          </button>
        ) : (
          <kbd aria-hidden="true">/</kbd>
        )}
      </div>
      {filter
        ? <FilteredPages key={filter} pages={pages} query={filter} />
        : <SidebarList sidebarData={pages} setSidebarData={setPages} />}
    </>
  )
}
