// An incident's files, as cards with their icon in the top right corner: the files its frontmatter lists (`files`,
// each a file in the incident's folder with an optional title and description), then the page's own source on GitHub.
//
//   files:
//     - file: "fund-flow-map.html"
//       title: "Fund flow map"
//       description: "Where the stolen XRAY v1 and its ADA went."

import { useFrontmatter, usePageData, withBase } from "@rspress/core/runtime"
import { useEditLink } from "@rspress/core/theme-original"
import { incidentId } from "./format"
import { Arrow } from "./Arrow"

type File = { file: string; title?: string; description?: string }

/** An outline icon from the XRAY/Design kit (Heroicons v2.2.0, MIT, Copyright (c) Tailwind Labs, Inc.). */
const Icon = ({ d }: { d: string }) => (
  <svg
    className="card-icon"
    viewBox="0 0 24 24"
    width="20"
    height="20"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d={d} />
  </svg>
)
const MAP =
  "M9 6.75V15m6-6v8.25m.503 3.498 4.875-2.437c.381-.19.622-.58.622-1.006V4.82c0-.836-.88-1.38-1.628-1.006l-3.869 1.934c-.317.159-.69.159-1.006 0L9.503 3.252a1.125 1.125 0 0 0-1.006 0L3.622 5.689C3.24 5.88 3 6.27 3 6.695V19.18c0 .836.88 1.38 1.628 1.006l3.869-1.934c.317-.159.69-.159 1.006 0l4.994 2.497c.317.158.69.158 1.006 0Z"
const FILE =
  "M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z"

/** How a file shows, by its extension: an HTML file is a map, JSON is data. */
const kindOf = (file: string) => {
  const ext = file.split(".").pop()?.toLowerCase() ?? ""
  if (ext === "html") return { kind: "Map", icon: MAP, action: "Open the map" }
  if (ext === "json") return { kind: "JSON", icon: FILE, action: "Open the data" }
  return { kind: ext.toUpperCase() || "File", icon: FILE, action: "Open the file" }
}

type CardProps = { href: string; kind: string; icon: string; title: string; text?: string; action: string }

function Card({ href, kind, icon, title, text, action }: CardProps) {
  return (
    <li className="card">
      <a href={href} target="_blank" rel="noopener">
        <Icon d={icon} />
        <p className="label">{kind}</p>
        <h3>{title}</h3>
        {text && <p className="card-text">{text}</p>}
        <p className="card-has">
          {action} <Arrow />
        </p>
      </a>
    </li>
  )
}

export function Files() {
  const { frontmatter } = useFrontmatter()
  const { page } = usePageData()
  const edit = useEditLink()
  const id = incidentId(page.routePath)
  const files = (frontmatter.files as File[] | undefined) ?? []
  return (
    <ul className="cards rp-not-doc">
      {files.map(({ file, title, description }) => (
        <Card key={file} href={withBase(`/${id}/${file}`)} title={title ?? file} text={description} {...kindOf(file)} />
      ))}
      {edit && (
        <Card
          href={edit.link.replace("/edit/", "/blob/")}
          kind="MDX"
          icon={FILE}
          title="index.mdx"
          text="This page's source."
          action="View on GitHub"
        />
      )}
    </ul>
  )
}
