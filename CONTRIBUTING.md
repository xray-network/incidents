# Contributing

The Cardano incident catalog at [wiki.xraynetwork.io/incidents](https://wiki.xraynetwork.io/incidents) is open to everyone:
report an incident it does not cover yet, correct or extend a report, or research and write one in full. This guide
covers all three.

## Report an incident

[Open an issue](https://github.com/xray-network/incidents/issues/new). A full write-up is not needed; these are enough
to start:

- **The project** and the date, or the period.
- **What happened**, in a few sentences.
- **The evidence:** transaction hashes and addresses, as many as you have.
- **Sources:** the project's own statements, news reports, forum threads.

**Responsible disclosure.** An incident that is still open, or a vulnerability not yet fixed, belongs with the
affected project first, in private. The catalog records incidents once they are fixed or public.

## Research an incident

Incidents marked **Draft** in the catalog are leads from public reports, each with its first sources and nothing yet
checked on the chain: a good place to start. Filter the catalog by Draft to list them.

Every figure in a report must be checkable on the chain by anyone. The steps below are the method the existing reports
follow.

### 1. Gather the data

- **Read the chain through [Koios](https://api.koios.rest)** (or XRAY/Graph's Koios, which serves the same API). The
  endpoints used most: `tx_info` (a transaction's inputs, outputs, assets and metadata), `address_txs`,
  `account_txs` and `account_addresses` (a wallet's history), `credential_txs` (every address with a payment key),
  `asset_txs` and `asset_history` (a token's history), `policy_asset_list` and `asset_utxos`.
- **Use an explorer** such as [cexplorer.io](https://cexplorer.io) or [cardanoscan.io](https://cardanoscan.io) for
  labels and a quick look; take the figures themselves from the API.
- **Keep your scripts and their raw output.** The Method section must say what was read and how.

### 2. Identify the parties by payment key

- **An address is a payment key and a stake key.** Only the payment key decides who can spend; anyone can build an
  address with someone else's stake key. That is how a Franken address attack works.
- **So a stake key is not proof of ownership.** It groups addresses, some of which its owner may not control. Name a
  wallet by the `addr1…` address the money moved through; give a stake address only to identify a participant whom a
  system recognised by stake key.
- **Name the exact address in each transaction you cite.** When a wallet has many addresses, the one used is the one
  to give.

### 3. Follow the money

- **Trace each hop** from the incident's transactions: where each output went next, until the money reaches a DEX, an
  exchange or a wallet that has kept it.
- **Recognise exchanges by their shape:** deposit addresses swept within minutes into hot wallets, sweeps of tens of
  inputs, payouts to many receivers with change. Stop at a custodial wallet: past it, customers' funds mix and the
  trail is the operator's to follow.
- **Read DEX trades from the pool**, not the order: the pool UTxO spent and the one created give the reserves, and so
  the price, before and after each fill. Script addresses are contracts; find what a contract is before describing it
  (its tokens, its redeemers, the project's announcements).
- **Reconcile.** Every unit of what was taken is accounted for: sold, sent, still held, or lost to fees. Put the
  reconciliation in a table.

### 4. Value the damage

- **The direct loss first:** the amount taken, at the price before the incident, from the DEX pool's reserves.
- **USD from a named source:** a daily close (for example Binance's ADA/USDT) on the dates concerned. Say that the
  rate is not from the chain.
- **Damage beyond the direct loss** (panic selling, liquidity leaving) only with a stated method, such as an event
  study against a benchmark of other tokens, with significance tests and the limits that apply. Keep value at stake
  apart from cash lost.

### 5. Find the public record

- **Search for public reports:** the project's statements, news, forum threads. Note where a report disagrees with the
  chain, and which the evidence supports.
- **If nothing is found, say so** in Sources.

### 6. Keep fact and inference apart

- **What the chain shows is fact.** What it suggests (that two wallets share an owner, that a wallet is an exchange)
  is stated as inference, with the reasoning.
- **No one is named or accused.** The chain links keys, not people. A report carries no personal data and no claim
  about who owns a wallet beyond what the chain and public statements show.

## Write the page

Each incident is a folder of its own, `src/pages/YYYY-MM-short-name/`, with its page, `index.mdx`, and any files it
offers (maps as `.html`, data as `.json`). The [README](README.md#adding-an-incident) gives the frontmatter, the
components and the statuses.

Every incident has the same sections at the top, in this order, so that incidents read alike:

| Section                  | What goes in it                                                                                                                   |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------- |
| `## Files`               | `<Files />`: the maps and data.                                                                                                   |
| `## Summary`             | Bullets, in this order: What happened · When · Loss · Damage · Who was affected · How it was resolved.                            |
| `## How it happened`     | How it worked, in plain words, then the transactions.                                                                             |
| `## Who was affected`    | The victims or accounts, in popups.                                                                                               |
| `## Damage`              | The loss in tokens and in USD, and any damage beyond it.                                                                          |
| `## How it was resolved` | Who covered the loss, and what is still owed; it should match the statuses.                                                       |
| `## Bounty`              | `<Bounty />`: the reward offered and what it is paid for, and whom to contact; "No bounty", with no contacts, when there is none. |
| …                        | The incident's own sections, for example Following the money and Leads.                                                           |
| `## Sources`             | Public reports, or "No public reports found".                                                                                     |
| `## Method`              | How the data was read and the figures calculated, and when the report was compiled.                                               |

An incident with an attacker to address can carry an offer to the attacker (`agreement` in the frontmatter, see the
README): what to return, to which address, and what follows if it is not. It shows as an orange block right under
the title.

Every incident has a state: `active` while there is something left to investigate (funds not recovered, the attacker
unknown, a bounty open), `closed` once there is nothing left to pursue. Its outcomes (`covered`, `restitution-due`,
`recovered`, `uncovered`) say how it was resolved. A report still being written or checked carries `draft: true`
instead, and shows only a Draft tag; give it a state and outcomes when you remove it. The
[README](README.md#tags) lists them.

Writing conventions:

- **Full transaction hashes and addresses** in tables and wherever a reader may need to look them up; shortened
  (`addr1q9frvl4a0wgm…`) only where the full one is given nearby.
- **Tables go in popups** (`<Popup title="…">`), so the page stays short.
- **Dates in UTC**, as `2022-10-02 18:03 UTC` in tables and `2 October 2022` in prose.
- **Amounts with their unit** (XRAY v1, ADA, USD) and with the decimals the token has.
- In MDX, write `\<` and `\{` for a literal `<` or `{`.

## Open a pull request

1. Fork the repository and create a branch.
2. Add or edit the incident's folder.
3. Run `npm install`, then `npm run dev` to read the page at `http://localhost:8802`, and `npm run build` and
   `npm run typecheck`: both must pass.
4. Open the pull request, with the method: how the data was read and how each figure was calculated. Attach the
   scripts or link to them if they are not in the folder.

A correction to an existing report can be as small as one edit: each page links to its source under "Edit on GitHub".

## Review

XRAY/Network reviews every pull request before it is published, and may ask for evidence or for changes. A report is
published once its figures check out on the chain. A party named in a report can ask for a correction in an issue.
