// Formatting shared by the components: dates in UTC, numbers.

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

/** A Unix time in seconds, or an ISO date, as a Date. */
const toDate = (value: number | string) => (typeof value === "number" ? new Date(value * 1000) : new Date(value))

export const day = (value: number | string) => {
  const d = toDate(value)
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`
}

export const time = (value: number | string) => {
  const d = toDate(value)
  const hh = String(d.getUTCHours()).padStart(2, "0")
  const mm = String(d.getUTCMinutes()).padStart(2, "0")
  return `${day(value)}, ${hh}:${mm} UTC`
}

/**
 * An incident's date as precise as its frontmatter gives it: "2023" a year, "2023-12" a month ("Dec 2023"),
 * "2023-12-08" a day ("Dec 8, 2023"), a full ISO time a day, or with `withTime` its time too.
 */
export const when = (value: string, withTime = false) => {
  if (/^\d{4}$/.test(value)) return value
  if (/^\d{4}-\d{2}$/.test(value)) return `${MONTHS[Number(value.slice(5, 7)) - 1]} ${value.slice(0, 4)}`
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return day(`${value}T00:00:00Z`)
  return withTime ? time(value) : day(value)
}

export const num = (value: number) => value.toLocaleString("en", { maximumFractionDigits: 6 })

/** One amount of one token. */
export type Amount = { amount: number; token: string }
/**
 * An incident's loss, one line per token: from `loss` as a number with its `token`, or as a list of amounts, each with
 * its token, when more than one token was taken. Empty when there was no loss.
 */
export const losses = (loss: unknown, token?: unknown): Amount[] =>
  Array.isArray(loss)
    ? loss.map((l: Partial<Amount>) => ({ amount: Number(l.amount), token: String(l.token ?? "") }))
    : loss != null
      ? [{ amount: Number(loss), token: String(token ?? "") }]
      : []

/** The site's address, for links that leave it (the AI prompt). */
export const SITE = "https://wiki.xraynetwork.io/incidents"
export const REPO = "https://github.com/xray-network/incidents"

/** An incident's id: its folder's name, from the page's route ("/<id>/"). */
export const incidentId = (routePath: string) => routePath.replace(/^\/|\/$/g, "").replace(/\/index$/, "")

/** The prompt an incident offers an AI assistant, the same on its page and in the catalog. */
export const incidentPrompt = (title: string, project: string, date: string, routePath: string) =>
  `Read the Cardano incident "${title}" (${project}, ${when(date)}): the page at ${SITE}/${incidentId(routePath)}/ and the files it lists. Explain what happened, how it worked, who was affected and how it was made right, citing the transactions. Then answer my questions about it.`
