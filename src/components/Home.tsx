// The homepage: what the catalog is, then every incident in a table, read from each incident's
// frontmatter at build time, with filters above it (project, tags) and sorting by date, title, project or loss in USD,
// all in the browser.

import { useEffect, useRef, useState } from "react"
import { usePages, withBase } from "@rspress/core/runtime"
import { type Amount, REPO, incidentPrompt, losses, num, when } from "./format"
import { Status, stateOf, statuses } from "./Status"
import { type BountyInfo, bountyAmount } from "./Bounty"
import { Arrow } from "./Arrow"
import { HeroArtwork } from "../theme/hero/HeroArtwork"

type Incident = {
  routePath: string
  title: string
  project: string
  date: string
  state?: string
  draft?: boolean
  status: string | string[]
  summary: string
  loss?: number | Amount[]
  token?: string
  loss_usd?: number
  affected?: string
  bounty?: BountyInfo
}

/** Heroicons v2.2.0 outline (MIT, Copyright (c) Tailwind Labs, Inc.): copy, and the check once copied. */
const COPY =
  "M15.75 17.25v3.375c0 .621-.504 1.125-1.125 1.125h-9.75a1.125 1.125 0 0 1-1.125-1.125V7.875c0-.621.504-1.125 1.125-1.125H6.75a9.06 9.06 0 0 1 1.5.124m7.5 10.376h3.375c.621 0 1.125-.504 1.125-1.125V11.25c0-4.46-3.243-8.161-7.5-8.876a9.06 9.06 0 0 0-1.5-.124H9.375c-.621 0-1.125.504-1.125 1.125v3.5m7.5 10.375H9.375a1.125 1.125 0 0 1-1.125-1.125v-9.25m12 6.625v-1.875a3.375 3.375 0 0 0-3.375-3.375h-1.5a1.125 1.125 0 0 1-1.125-1.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25"
const CHECK = "m4.5 12.75 6 6 9-13.5"

/** A link that copies an incident's prompt (as its page offers), with a copy icon that turns into a check. */
function CopyPrompt({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)
  const copy = () =>
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    })
  return (
    <p className="c-ask">
      <button type="button" className="copy-link" onClick={copy} title={text}>
        <svg
          viewBox="0 0 24 24"
          width="16"
          height="16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d={copied ? CHECK : COPY} />
        </svg>
        <span>{copied ? "Copied" : "Copy prompt"}</span>
      </button>
    </p>
  )
}

/** The catalog's tags on first load: none, so every incident shows (All). */
const DEFAULT_TAGS: string[] = []
/** The tags the "Active with bounty" link chooses. */
const ACTIVE_BOUNTY = ["state:active", "bounty:yes"]

type Option = { id: string; label: string; dot?: Record<string, string> }

/**
 * A filter's select, drawn by hand so the project and the tags look alike: a button with what is chosen, and a menu
 * of options, the first of which ("All …") clears the choice. `multi` takes any number of options, each with a
 * checkbox; otherwise picking one chooses it alone and closes the menu.
 */
function Picker({
  name,
  all,
  options,
  chosen,
  pick,
  clear,
  multi = false,
}: {
  name: string
  all: string
  options: Option[]
  chosen: Set<string>
  pick: (id: string) => void
  clear: () => void
  multi?: boolean
}) {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  // Closes on a click outside it, or on Escape.
  useEffect(() => {
    if (!open) return
    const away = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false)
    }
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false)
    }
    document.addEventListener("pointerdown", away)
    document.addEventListener("keydown", esc)
    return () => {
      document.removeEventListener("pointerdown", away)
      document.removeEventListener("keydown", esc)
    }
  }, [open])
  const picked = options.filter((o) => chosen.has(o.id))
  const label =
    picked.length === 0
      ? all
      : picked.length <= 2
        ? picked.map((o) => o.label).join(", ")
        : `${picked.length} ${name.toLowerCase()}`
  const choose = (then: () => void) => () => {
    then()
    if (!multi) setOpen(false)
  }
  return (
    <div className={multi ? "picker picker-multi" : "picker"} ref={root}>
      <button
        type="button"
        className="picker-btn"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <span className="sr-only">{name}: </span>
        {label}
      </button>
      {open && (
        <div className="picker-menu" role="listbox" aria-multiselectable={multi} aria-label={name}>
          <button type="button" role="option" aria-selected={chosen.size === 0} onClick={choose(clear)}>
            <span className="check" aria-hidden="true" />
            {all}
          </button>
          {options.map((o) => (
            <button
              key={o.id}
              type="button"
              role="option"
              aria-selected={chosen.has(o.id)}
              onClick={choose(() => pick(o.id))}
            >
              <span className="check" aria-hidden="true" />
              {o.dot && <span className="dot" {...o.dot} aria-hidden="true" />}
              {o.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

/** The columns the catalog sorts by, and the order each starts in. */
type SortKey = "date" | "title" | "project" | "loss"
const FIRST: Record<SortKey, "asc" | "desc"> = { date: "desc", title: "asc", project: "asc", loss: "desc" }
const SORTED: Record<SortKey, Record<"asc" | "desc", string>> = {
  date: { asc: "oldest first", desc: "newest first" },
  title: { asc: "A to Z", desc: "Z to A" },
  project: { asc: "A to Z", desc: "Z to A" },
  loss: { asc: "smallest first", desc: "largest first" },
}

export function Home() {
  const { pages } = usePages()
  const incidents: Incident[] = pages
    .filter((p) => p.frontmatter?.project && p.frontmatter?.date)
    .map((p) => ({ ...(p.frontmatter as Omit<Incident, "routePath">), routePath: p.routePath }))

  // The filters: the project, and any number of tags (state or Draft, outcome, bounty). Within a group any chosen tag matches;
  // across groups, all must.
  // Sorted by date, newest first, until a column header is clicked.
  const [sort, setSort] = useState<{ key: SortKey; dir: "asc" | "desc" }>({ key: "date", dir: "desc" })
  const [project, setProject] = useState("")
  // A search: every word must appear in the incident's title, summary, project or who was affected.
  const [query, setQuery] = useState("")
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  const matches = (i: Incident) => {
    const text = [i.title, i.summary, i.project, i.affected ?? ""].join(" ").toLowerCase()
    return words.every((w) => text.includes(w))
  }
  // No tags by default: All.
  const [chosen, setChosen] = useState<Set<string>>(() => new Set(DEFAULT_TAGS))
  const projects = [...new Set(incidents.map((i) => i.project))].sort()
  const allStatuses = [...new Set(incidents.filter((i) => i.draft !== true).flatMap((i) => statuses(i.status)))].sort()
  // A draft has the Draft tag only: its state and outcomes are not established yet.
  const tagsOf = (i: Incident) =>
    i.draft === true
      ? ["state:draft"]
      : [
          `state:${stateOf(i.state)}`,
          ...statuses(i.status).map((s) => `status:${s}`),
          ...(bountyAmount(i.bounty) ? ["bounty:yes"] : []),
        ]
  const groups = [...new Set([...chosen].map((t) => t.split(":")[0]))]
  const shown = incidents
    .slice()
    .sort((a, b) => {
      // An incident with no loss in USD goes last, whichever way the loss is sorted.
      if (sort.key === "loss" && (a.loss_usd == null) !== (b.loss_usd == null)) return a.loss_usd == null ? 1 : -1
      const by =
        sort.key === "date"
          ? Date.parse(a.date) - Date.parse(b.date)
          : sort.key === "loss"
            ? (a.loss_usd ?? 0) - (b.loss_usd ?? 0)
            : a[sort.key].localeCompare(b[sort.key])
      // Ties by date, newest first.
      return (sort.dir === "asc" ? by : -by) || Date.parse(b.date) - Date.parse(a.date)
    })
    .filter((i) => {
      const has = tagsOf(i)
      return (
        matches(i) &&
        (!project || i.project === project) &&
        groups.every((g) => [...chosen].some((t) => t.startsWith(`${g}:`) && has.includes(t)))
      )
    })
  const toggle = (t: string) =>
    setChosen((now) => {
      const next = new Set(now)
      if (next.has(t)) next.delete(t)
      else next.add(t)
      return next
    })
  const filtered = Boolean(
    query.trim() || project || chosen.size !== DEFAULT_TAGS.length || DEFAULT_TAGS.some((t) => !chosen.has(t))
  )
  const active = incidents.filter((i) => i.draft !== true && stateOf(i.state) === "active").length
  const tagOptions: Option[] = [
    { id: "state:active", label: "Active", dot: { "data-state": "active" } },
    { id: "state:closed", label: "Closed", dot: { "data-state": "closed" } },
    // Draft only once some incident is one.
    ...(incidents.some((i) => i.draft === true)
      ? [{ id: "state:draft", label: "Draft", dot: { "data-draft": "" } }]
      : []),
    ...allStatuses.map((s) => ({
      id: `status:${s}`,
      label: s.charAt(0).toUpperCase() + s.slice(1).replace(/-/g, " "),
      dot: { "data-status": s },
    })),
    { id: "bounty:yes", label: "Bounty", dot: { "data-bounty": "" } },
  ]
  const reset = () => {
    setQuery("")
    setProject("")
    setChosen(new Set(DEFAULT_TAGS))
  }

  return (
    <div className="home rp-not-doc">
      <section className="spectre-hero" aria-labelledby="incidents-title">
        <HeroArtwork />
        <div className="spectre-hero-grid">
          <p className="label">XRAY/Network · Cardano incident catalog</p>
          <h1 id="incidents-title">Cardano incidents, in the open</h1>
          <p className="lead">
            Every security incident in the Cardano ecosystem, written down and open to check: hacks, exploits and costly
            mistakes, at any project. What happened, who was affected and whether it was made right, with the transactions
            behind every figure.
          </p>
          <p className="home-cta">
            <a className="btn btn-main" href={withBase("/contribute")}>
              Contribute research
            </a>
            <a className="btn" href={`${REPO}/issues/new`} target="_blank" rel="noopener">
              Report an incident <Arrow />
            </a>
            <a className="btn" href="https://xraynetwork.io" target="_blank" rel="noopener">
              Visit XRAY/Network <Arrow />
            </a>
          </p>
        </div>
      </section>
      <section id="catalog" aria-label="Catalog">
        <div className="filters" role="group" aria-label="Filters">
          <label className="search">
            <span className="sr-only">Search incidents</span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search incidents"
              autoComplete="off"
              spellCheck={false}
            />
          </label>
          <Picker
            name="Projects"
            all="All projects"
            options={projects.map((p) => ({ id: p, label: p }))}
            chosen={new Set(project ? [project] : [])}
            pick={setProject}
            clear={() => setProject("")}
          />
          <Picker
            name="Tags"
            all="All tags"
            options={tagOptions}
            chosen={chosen}
            pick={toggle}
            clear={() => setChosen(new Set())}
            multi
          />
          {/* A shortcut: the tags set to Active and Bounty, the incidents open for investigators with a reward. */}
          <button
            type="button"
            className="filters-link"
            aria-pressed={chosen.size === ACTIVE_BOUNTY.length && ACTIVE_BOUNTY.every((t) => chosen.has(t))}
            onClick={() => setChosen(new Set(ACTIVE_BOUNTY))}
          >
            Active with bounty
          </button>
          <p className="filters-count">
            {shown.length} of {incidents.length} {incidents.length === 1 ? "incident" : "incidents"} · {active} active
            {filtered && (
              <button type="button" className="filters-reset" onClick={reset}>
                Reset
              </button>
            )}
          </p>
        </div>
        <div className="table">
          <table className="catalog">
            {/* Fixed widths (incidents.css), so the columns do not move when the filters change the rows. */}
            <colgroup>
              <col />
              <col className="w-date" />
              <col className="w-project" />
              <col className="w-loss" />
              <col className="w-affected" />
              <col className="w-status" />
            </colgroup>
            <thead>
              <tr>
                {(
                  [
                    ["title", "Incident"],
                    ["date", "Date"],
                    ["project", "Project"],
                    ["loss", "Loss"],
                  ] as const
                ).map(([key, label]) => {
                  const on = sort.key === key
                  return (
                    <th key={key} aria-sort={on ? (sort.dir === "asc" ? "ascending" : "descending") : undefined}>
                      <button
                        type="button"
                        className="th-sort"
                        onClick={() =>
                          setSort(on ? { key, dir: sort.dir === "asc" ? "desc" : "asc" } : { key, dir: FIRST[key] })
                        }
                      >
                        {label}
                        {key === "loss" && <span className="th-note">USD</span>}
                        {on && <Arrow dir={sort.dir === "asc" ? "up" : "down"} />}
                        {on && <span className="sr-only">, {SORTED[key][sort.dir]}</span>}
                      </button>
                    </th>
                  )
                })}
                <th>Affected</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((i) => (
                <tr key={i.routePath}>
                  <td className="c-title">
                    <a href={withBase(i.routePath)}>{i.title}</a>
                    <p className="c-sum">{i.summary}</p>
                    <CopyPrompt text={incidentPrompt(i.title, i.project, i.date, i.routePath)} />
                  </td>
                  <td className="nowrap">{when(i.date)}</td>
                  <td>{i.project}</td>
                  <td className="c-amount">
                    {losses(i.loss, i.token).map((l) => (
                      <span key={l.token} className="c-line">
                        {num(Math.round(l.amount))} <small>{l.token}</small>
                      </span>
                    ))}
                    {i.loss == null && <span className="mut">—</span>}
                    {i.loss_usd != null && <span className="c-usd">≈ ${num(Math.round(i.loss_usd))} at the time</span>}
                  </td>
                  <td>{i.affected ?? <span className="mut">—</span>}</td>
                  <td>
                    <Status
                      value={i.status}
                      state={i.state ?? "active"}
                      draft={i.draft}
                      bounty={bountyAmount(i.bounty)}
                    />
                  </td>
                </tr>
              ))}
              {shown.length === 0 && (
                <tr>
                  <td colSpan={6} className="c-none">
                    No incidents match these filters.{" "}
                    <button type="button" className="filters-reset" onClick={reset}>
                      Reset
                    </button>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
