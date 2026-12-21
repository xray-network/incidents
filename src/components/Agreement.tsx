// An offer to the attacker, from the incident's frontmatter (`agreement`), as an orange block right under the page's
// title (IncidentHeader draws it): what to return, what the project does if it is returned, and what it claims in
// court if it is not. Optional: only incidents with an attacker to address need it.
//
//   agreement:
//     return:
//       amount: 396972.97
//       token: "ADA"
//       what: "the ADA received from selling the stolen XRAY v1 on Minswap"
//     if_returned: "XRAY/Network drops all legal action: it ends its investigation and withdraws every claim it has filed in court."
//     otherwise:
//       amount: 186800
//       currency: "USD"
//       basis: "the direct loss: 5,554,113 XRAY v1 at the pre-hack price, 444,735 ADA at $0.42"
//     to: "addr1…"                   # optional: the address to return to; left out, the return is arranged by contact
//     deadline: "2027-01-31"         # optional
//     contact:                       # optional: used only when the page has no bounty with contacts, which it links to
//       handle: "hello@xray.app"
//       url: "mailto:hello@xray.app"

import { useFrontmatter } from "@rspress/core/runtime"
import type { BountyInfo } from "./Bounty"
import { day, num } from "./format"
import { Arrow } from "./Arrow"

export type AgreementInfo = {
  return: { amount: number; token: string; what?: string }
  if_returned: string
  otherwise?: { amount: number; currency: string; basis?: string }
  to?: string
  deadline?: string
  contact?: { handle: string; url: string }
}

/** A money amount: "$186,800" for USD, "186,800 EUR" for any other currency. */
const money = (amount: number, currency: string) =>
  currency === "USD" ? `$${num(amount)}` : `${num(amount)} ${currency}`

export function Agreement() {
  const { frontmatter } = useFrontmatter()
  const a = frontmatter.agreement as AgreementInfo | undefined
  if (!a) return null
  const c = a.contact
  // With a bounty that has contacts, the block links to it (the page's Bounty section) instead of its own contact.
  const bounty = frontmatter.bounty as BountyInfo | undefined
  const toBounty = Boolean(bounty?.amount && bounty.contacts?.length)
  return (
    <div className="agreement rp-not-doc">
      <p className="agreement-label">Offer to the attacker</p>
      <p className="agreement-return">
        Return {num(a.return.amount)} <small>{a.return.token}</small>
      </p>
      {a.return.what && <p className="agreement-what">{a.return.what}</p>}
      <dl className="agreement-terms">
        <div>
          <dt>If it is returned</dt>
          <dd>{a.if_returned}</dd>
        </div>
        {a.otherwise && (
          <div>
            <dt>If it is not</dt>
            <dd>
              The damage is claimed in court, in {a.otherwise.currency}:{" "}
              <strong>{money(a.otherwise.amount, a.otherwise.currency)}</strong>
              {a.otherwise.basis && <>, {a.otherwise.basis}</>}.
            </dd>
          </div>
        )}
      </dl>
      {a.to && (
        <div className="agreement-to">
          <p className="agreement-label">Return address</p>
          <code>{a.to}</code>
        </div>
      )}
      <p className="agreement-how">
        {toBounty ? (
          <>
            <a href="#bounty">
              Info &amp; contacts <Arrow dir="down" />
            </a>{" "}
          </>
        ) : (
          c && (
            <>
              {a.to ? "Questions:" : "To arrange the return, write to"} <a href={c.url}>{c.handle}</a>.{" "}
            </>
          )
        )}
        {a.deadline && <>The offer stands until {day(a.deadline)}.</>}
      </p>
    </div>
  )
}
