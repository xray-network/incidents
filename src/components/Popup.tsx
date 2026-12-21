// A table (or any block of Markdown) kept off the page: a row with its title and its number of rows, which opens it in
// a popup. The content is in the page's HTML all the same, for search and for anyone reading the source.
//
//   <Popup title="Victims" note="Sorted by amount stolen.">
//
//   | # | Stake address | Stolen |
//   |---|---|---:|
//   …
//
//   </Popup>

import { type ReactNode, useEffect, useRef, useState } from "react"
import { Arrow } from "./Arrow"

const TABLE =
  "M3.375 19.5h17.25m-17.25 0a1.125 1.125 0 0 1-1.125-1.125M3.375 19.5h7.5c.621 0 1.125-.504 1.125-1.125m-9.75 0V5.625m0 12.75v-1.5c0-.621.504-1.125 1.125-1.125m18.375 2.625V5.625m0 12.75c0 .621-.504 1.125-1.125 1.125m1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125m0 3.75h-7.5A1.125 1.125 0 0 1 12 18.375m9.75-12.75c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125m19.5 0v1.5c0 .621-.504 1.125-1.125 1.125M2.25 5.625v1.5c0 .621.504 1.125 1.125 1.125m0 0h17.25m-17.25 0h7.5c.621 0 1.125.504 1.125 1.125M3.375 8.25c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125m17.25-3.75h-7.5c-.621 0-1.125.504-1.125 1.125m8.625-1.125c.621 0 1.125.504 1.125 1.125v1.5c0 .621-.504 1.125-1.125 1.125m-17.25 0h7.5m-7.5 0c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125M12 10.875v-1.5m0 1.5c0 .621-.504 1.125-1.125 1.125M12 10.875c0 .621.504 1.125 1.125 1.125m-2.25 0c.621 0 1.125.504 1.125 1.125M13.125 12h7.5m-7.5 0c-.621 0-1.125.504-1.125 1.125M20.625 12c.621 0 1.125.504 1.125 1.125v1.5c0 .621-.504 1.125-1.125 1.125m-17.25 0h7.5M12 14.625v-1.5m0 1.5c0 .621-.504 1.125-1.125 1.125M12 14.625c0 .621.504 1.125 1.125 1.125m-2.25 0c.621 0 1.125.504 1.125 1.125m0 1.5v-1.5m0 0c0-.621.504-1.125 1.125-1.125m0 0h7.5"

/** An outline icon from the XRAY/Design kit (Heroicons v2.2.0, MIT, Copyright (c) Tailwind Labs, Inc.). */
const Icon = ({ d }: { d: string }) => (
  <svg
    viewBox="0 0 24 24"
    width="18"
    height="18"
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

export function Popup({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const body = useRef<HTMLDivElement>(null)
  const [rows, setRows] = useState<number>()

  useEffect(() => {
    const tables = body.current?.querySelectorAll("table") ?? []
    if (tables.length === 1) setRows(tables[0].querySelectorAll("tbody tr").length)
  }, [])

  const open = () => dialog.current?.showModal()
  const close = () => dialog.current?.close()

  return (
    <div className="pop">
      <button type="button" className="pop-open rp-not-doc" onClick={open} aria-haspopup="dialog">
        <Icon d={TABLE} />
        <span className="pop-title">{title}</span>
        {rows !== undefined && (
          <span className="pop-rows">{rows === 1 ? "1 row" : `${rows.toLocaleString("en")} rows`}</span>
        )}
        <span className="pop-act">
          Open <Arrow />
        </span>
      </button>
      <dialog
        ref={dialog}
        className="pop-dialog"
        aria-label={title}
        onClick={(e) => e.target === e.currentTarget && close()}
      >
        <div className="pop-head rp-not-doc">
          <div>
            <p className="pop-name">{title}</p>
            {note && <p className="pop-note">{note}</p>}
          </div>
          <button type="button" className="btn" onClick={close}>
            Close
          </button>
        </div>
        <div className="pop-body" ref={body}>
          {children}
        </div>
      </dialog>
    </div>
  )
}
