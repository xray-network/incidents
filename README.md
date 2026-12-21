# Cardano incidents

An open catalog of incidents in the Cardano ecosystem, at
[wiki.xraynetwork.io/incidents](https://wiki.xraynetwork.io/incidents): hacks, exploits, scams, outages and costly mistakes, at
any project, from 2017 on. Each incident has a report that says what happened, who was affected, what was lost and
whether it was made right, with the transactions and sources behind every figure.

To report an incident or research one, see [CONTRIBUTING.md](CONTRIBUTING.md). Incidents marked **Draft** are leads
from public reports, not yet checked on the chain: a good place to start.

## What an incident record holds

Every incident is one folder, `src/pages/<id>/`, named `YYYY-MM-short-name`, which is also its address on the site
(`/incidents/<id>/`). In it:

- `index.mdx`: the report. Its frontmatter is the record the catalog reads (title, project, date, tags, loss); the
  body is the report itself, in Markdown, under the same sections as every other incident.
- Any files the report offers, published as they are: maps as self-contained HTML, data as JSON.

A report reads nothing from its files: everything it shows is in `index.mdx`, so it can be moved, read or reviewed on
its own.

### Tags

Every incident shows its tags in this order, in the catalog and in its header: its state, its outcomes, then its
bounty. A draft shows the Draft tag only, and needs no state or outcomes until it is checked.

| Field    | Values            | Meaning                                                                                   |
| -------- | ----------------- | ----------------------------------------------------------------------------------------- |
| `state`  | `active`          | Still open for investigators: funds not recovered, the attacker unknown or a bounty open. |
|          | `closed`          | Nothing left to pursue.                                                                   |
| `status` | `covered`         | The victims were made whole.                                                              |
|          | `restitution-due` | The attacker still holds what was taken and owes it back.                                 |
|          | `recovered`       | What was taken was returned.                                                              |
|          | `uncovered`       | Nobody made the victims whole.                                                            |
| `draft`  | `true`            | Not finished or verified yet: the only tag shown. Left out once it is.                    |
| `bounty` | amount and token  | Shown as a tag, "Bounty 10,000 ADA", when it has an amount.                               |

Any other outcome (`recovery-pending`, `refunds-pending`, …) shows as written, with its hyphens as spaces. The build
warns when a finished incident has no state, or is closed while its status says `restitution-due`.

### Loss

The loss is what the victims lost, in the tokens taken, not what the attacker made from them. When more than one token
was taken, each is listed. `loss_usd` is the whole loss in USD at the time: each token at its daily close in USD on the
incident's day (Binance's USDT pair where there is one), and a pegged token at its peg. The report's Damage section
shows the sum, and its Method section says where every rate comes from. Incidents with no loss in tokens (an outage, a
dispute, a near miss) leave it out.

### Sections

Every report has the same sections at the top, in this order and under these names, so incidents read alike. After
them come the sections only that incident needs (for a hack, say, Following the money and Leads to the attacker), and
every report ends with Sources and Method.

| Section                  | What goes in it                                                                                                                   |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------- |
| `## Files`               | `<Files />`: the maps and data.                                                                                                   |
| `## Summary`             | Bullets, in this order: What happened · When · Loss · Damage · Who was affected · How it was resolved.                            |
| `## How it happened`     | How it worked, in plain words, then the transactions.                                                                             |
| `## Who was affected`    | The victims or accounts, in popups.                                                                                               |
| `## Damage`              | The loss in tokens and in USD, and any damage beyond it.                                                                          |
| `## How it was resolved` | Who covered the loss, and what is still owed; it should match the tags.                                                           |
| `## Bounty`              | `<Bounty />`: the reward offered and what it is paid for, and whom to contact; "No bounty", with no contacts, when there is none. |
| …                        | The incident's own sections.                                                                                                      |
| `## Sources`             | Public reports, or "No public reports found".                                                                                     |
| `## Method`              | How the data was read and the figures calculated, with where any rate not from the chain comes from.                              |

## Adding an incident

1. Make a folder `src/pages/<id>/`, where `<id>` is `YYYY-MM-short-name`.
2. Put any files it should offer (maps, data) in the folder.
3. Write `src/pages/<id>/index.mdx`. Its `##` and `###` headings make the page's outline, and the frontmatter's
   `summary` is what the catalog shows.

   ```mdx
   ---
   title: "Example DEX pool exploit"
   project: "Example DEX"
   date: "2026-01-15T09:30:00Z" # when it happened, UTC; "2026-01-15", "2026-01" or "2026" if that is all that is known
   state: active # active (still open for investigators) or closed (nothing left to pursue)
   draft: true # optional: the report is not finished or verified yet; shows the Draft tag only
   status: [uncovered] # one outcome or a list, see Tags
   summary: "What happened, in a few sentences."
   loss: 1250000 # optional: the amount lost, in token units
   token: "ADA"
   # or, when more than one token was taken, a list, one line each in the catalog and the header:
   # loss:
   #   - amount: 1250000
   #     token: "ADA"
   #   - amount: 800000
   #     token: "USDM"
   loss_usd: 412000 # optional: the whole loss in USD at the time, every token counted (see Loss)
   affected: "Liquidity providers" # optional, for the catalog
   figures: # optional: the header's figures after the loss, in this order
     Kind: "Hack"
     Victims: "120"
   bounty: # optional: the Bounty section, the incident's own; amount 0 or left out: no bounty, and no contacts
     amount: 10000
     token: "ADA"
     for: "Paid for information or research that leads to restitution of the stolen funds."
     offered_by: "Example DEX" # optional
     date: "2026-01-20" # optional, when it was offered
     source: "https://…" # optional, where it was announced
     contacts:
       - name: "Email"
         handle: "security@example.org"
         url: "mailto:security@example.org"
   agreement: # optional: an offer to the attacker, an orange block right under the title
     return:
       amount: 1000000
       token: "ADA"
       what: "What the attacker is asked to return." # optional
     if_returned: "What the victim party commits to if it is returned."
     otherwise: # optional: the damage claimed in court if it is not returned
       amount: 412000
       currency: "USD"
       basis: "the direct loss, at the time" # optional
     to: "addr1…" # optional: the address to return to; left out, the return is arranged by contact
     deadline: "2026-03-01" # optional
     contact: # optional; with a bounty that has contacts, the block links to the Bounty section instead
       handle: "security@example.org"
       url: "mailto:security@example.org"
   files: # optional: files in the same folder, shown under Files (.html as maps, .json as data)
     - file: "fund-flow-map.html"
       title: "Fund flow map" # optional, the file's name if left out
       description: "Where the stolen funds went." # optional
   ---

   import { IncidentHeader, Files, Bounty, Popup } from "@theme"

   <IncidentHeader>

   The description, in Markdown, above the AI prompt. Leave it out (`<IncidentHeader />`) to show the summary instead.

   </IncidentHeader>

   ## Files

   <Files />

   ## Summary

   The report, in Markdown, in the sections above. Tables go in popups, so the page stays short:

   <Popup title="Victims" note="Sorted by amount lost.">

   |   # | Address  |   Lost |
   | --: | -------- | -----: |
   |   1 | `addr1…` | 50,000 |

   </Popup>
   ```

   In MDX, write `\<` and `\{` for a literal `<` or `{` in the text.

## The site

Built with [Rspress](https://rspress.rs) into static pages, served by Cloudflare Workers static assets (no Worker
code).

| Path                  | What it is                                                                                  |
| --------------------- | ------------------------------------------------------------------------------------------- |
| `src/pages/<id>/`     | The incidents, one folder each (see above).                                                 |
| `src/pages/index.mdx` | The homepage: the catalog, read from every incident's frontmatter, with search and filters. |
| `src/pages/public/`   | Files published under `/incidents/`, including favicons and the logo.                       |
| `src/components/`     | The incident pages' components and styles: header, files, popups, tags, bounty, catalog.    |
| `src/theme/`          | The XRAY theme: palette, top bar, logo, menu, theme switch.                                 |
| `rspress.config.ts`   | The site's config, with the menu built from the incidents' frontmatter.                     |

The components a report uses come from `@theme`, with no path.

```sh
npm install
npm run dev        # serve at http://localhost:8802/incidents/, reloading on changes
npm run build      # build into build/incidents/
npm run preview    # serve the local build at /incidents/
npm run typecheck  # tsc
npm run deploy     # build and deploy to wiki.xraynetwork.io/incidents
npm run format     # prettier
```

Deploy with Cloudflare access (`wrangler login`). The Worker serves both `/incidents` and `/incidents/*` on
`wiki.xraynetwork.io`. Rspress writes the site to `build/incidents/`. The build copies `cloudflare/_headers`
to the asset root so the JSON files retain their cross-origin and cache headers.
