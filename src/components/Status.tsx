// An incident's tags, in this order: its state, its outcomes, and its bounty if it has one; a draft shows Draft only.
//
//   state: active | closed      exactly one (frontmatter `state`)
//     active   still open for investigators: funds not recovered, attacker unknown or a bounty open
//     closed   nothing left to pursue
//   status: one outcome or a list of them (frontmatter `status`)
//     covered          the victims were made whole
//     restitution-due  the attacker still holds what was taken and owes it back
//     recovered        what was taken was returned
//     uncovered        nobody made the victims whole
//   Any other outcome shows as written, with the hyphens as spaces.
//   draft: true (frontmatter `draft`) while the report is not finished or verified: then the Draft tag is its only
//   tag, since its state and outcomes are not established yet.
//   bounty: from the frontmatter's `bounty` (its amount and token), when it has an amount.

export const statuses = (value: unknown): string[] => (Array.isArray(value) ? value : value ? [value] : []).map(String)

export type State = "active" | "closed"
export const stateOf = (value: unknown): State => (value === "closed" ? "closed" : "active")

export function Status({
  value,
  state,
  draft,
  bounty,
}: {
  value: unknown
  state?: unknown
  draft?: unknown
  bounty?: string | null
}) {
  if (draft === true)
    return (
      <span className="tags">
        <span className="tag tag-draft">Draft</span>
      </span>
    )
  return (
    <span className="tags">
      {state !== undefined && (
        <span className="tag tag-state" data-state={stateOf(state)}>
          {stateOf(state)}
        </span>
      )}
      {statuses(value).map((s) => (
        <span key={s} className="tag" data-status={s}>
          {s.replace(/-/g, " ")}
        </span>
      ))}
      {bounty && <span className="tag tag-bounty">Bounty {bounty}</span>}
    </span>
  )
}
