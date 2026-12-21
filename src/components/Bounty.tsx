// An incident's bounty, from its frontmatter (`bounty`), in three blocks one under another: the reward offered and what
// it is paid for, its public information (who offered it, when, the announcement), then whom to contact. With no
// amount (left out or 0) it says there is no bounty, and shows no contacts. Each incident gives its own bounty data.
//
//   bounty:
//     amount: 10000                 # 0 or left out: no bounty
//     token: "ADA"
//     for: "Information or research that leads to restitution of the stolen funds."
//     offered_by: "XRAY/Network"    # optional
//     date: "2022-10-15"            # optional, when it was offered
//     source: "https://…"           # optional, where it was announced
//     contacts:
//       - name: "Email"
//         handle: "hello@xray.app"
//         url: "mailto:hello@xray.app"
//       - name: "X"
//         handle: "@xray_network"
//         url: "https://x.com/xray_network"

import { useFrontmatter } from "@rspress/core/runtime"
import { day, num } from "./format"
import { Arrow } from "./Arrow"

export type Contact = { name: string; handle?: string; url: string }
export type BountyInfo = {
  amount?: number
  token?: string
  for?: string
  offered_by?: string
  date?: string
  source?: string
  contacts?: Contact[]
}

/** The bounty's amount as the catalog shows it: "10,000 ADA", or null for none. */
export const bountyAmount = (b?: BountyInfo) => (b?.amount ? `${num(b.amount)} ${b.token ?? ""}`.trim() : null)

export function Bounty() {
  const { frontmatter } = useFrontmatter()
  const b = (frontmatter.bounty as BountyInfo | undefined) ?? {}
  const offered = [b.offered_by && `Offered by ${b.offered_by}`, b.date && `on ${day(b.date)}`]
    .filter(Boolean)
    .join(" ")
  return (
    <div className="bounty rp-not-doc">
      <div className="bounty-offer">
        <p className="label">Bounty</p>
        {b.amount ? (
          <p className="bounty-value">
            {num(b.amount)} <small>{b.token}</small>
          </p>
        ) : (
          <p className="bounty-value bounty-none">No bounty</p>
        )}
        {b.for && <p className="bounty-for">{b.for}</p>}
      </div>
      {(offered || b.source) && (
        <div className="bounty-public">
          <p className="label">Public information</p>
          <p className="bounty-meta">
            {offered}
            {offered && b.source && " · "}
            {b.source && (
              <a href={b.source} target="_blank" rel="noopener">
                Announcement <Arrow />
              </a>
            )}
          </p>
        </div>
      )}
      {b.amount && b.contacts && b.contacts.length > 0 ? (
        <div className="bounty-contact">
          <p className="label">Contact</p>
          <ul>
            {b.contacts.map((c) => (
              <li key={c.url}>
                <span className="bounty-channel">{c.name}</span>
                <a href={c.url} {...(c.url.startsWith("http") ? { target: "_blank", rel: "noopener" } : {})}>
                  {c.handle ?? c.url}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  )
}
