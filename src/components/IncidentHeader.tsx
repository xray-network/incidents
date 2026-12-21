// The top of an incident's page, from its frontmatter: the project, time and statuses with "Edit on GitHub", the title,
// the description (the Markdown written inside <IncidentHeader>, or else the frontmatter's summary), a prompt for an AI
// assistant, and the headline figures (the loss, then `figures`, in order).

import { useState } from "react"
import { useFrontmatter, usePageData } from "@rspress/core/runtime"
import { useEditLink } from "@rspress/core/theme-original"
import { incidentPrompt, losses, num, when } from "./format"
import { Status } from "./Status"
import { Agreement } from "./Agreement"
import { type BountyInfo, bountyAmount } from "./Bounty"
import { Arrow } from "./Arrow"

/** A prompt to paste into an AI assistant, with a button that copies it. */
export function Ask({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)
  const copy = () =>
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    })
  return (
    <div className="ask">
      <div className="ask-head">
        <p className="label">
          <span className="n">AI</span> · Ask an assistant
        </p>
        <div className="ask-act">
          <button type="button" className="btn btn-main" onClick={copy}>
            {copied ? "Copied" : "Copy prompt"}
          </button>
        </div>
      </div>
      <p className="ask-text">{text}</p>
    </div>
  )
}

export function IncidentHeader({ children }: { children?: React.ReactNode }) {
  const { frontmatter: fm } = useFrontmatter()
  const { page } = usePageData()
  const edit = useEditLink()
  const title = String(fm.title)
  const date = String(fm.date)

  const prompt = incidentPrompt(title, String(fm.project), date, page.routePath)

  const figures = Object.entries((fm.figures as Record<string, string | number> | undefined) ?? {})
  const facts: [string, React.ReactNode][] = [
    // The loss in tokens, a line for each, when there was one (a network failure or a dispute may have none).
    ...(fm.loss != null
      ? [
          [
            "Loss",
            <>
              {losses(fm.loss, fm.token).map((l) => (
                <span key={l.token} className="fact-line">
                  {num(l.amount)} <small>{l.token}</small>
                </span>
              ))}
              {fm.loss_usd != null && (
                <span className="fact-usd">≈ ${num(Math.round(Number(fm.loss_usd)))} at the time</span>
              )}
            </>,
          ] as [string, React.ReactNode],
        ]
      : []),
    ...figures.map(([k, v]): [string, React.ReactNode] => [k, typeof v === "number" ? num(v) : String(v)]),
  ]

  return (
    <header className="inc-head rp-not-doc">
      <div className="inc-meta">
        <p className="label">
          {String(fm.project)} · {when(date, true)}{" "}
          <Status
            value={fm.status}
            state={fm.state ?? "active"}
            draft={fm.draft}
            bounty={bountyAmount(fm.bounty as BountyInfo | undefined)}
          />
        </p>
        {edit && (
          <a className="inc-edit" href={edit.link} target="_blank" rel="noopener">
            {edit.text} <Arrow />
          </a>
        )}
      </div>
      <h1 className="inc-title">{title}</h1>
      <Agreement />
      <div className="inc-lead">{children ?? <p>{String(fm.summary)}</p>}</div>
      <Ask text={prompt} />
      <dl className="facts">
        {facts.map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
    </header>
  )
}
