# mangu-research

The canonical, version-controlled research ledger for the entire Mangu
Platforms portfolio (~12 product repos: `my_publishing`, `swarm-city`,
`letters`, `hathor`, `cashmere`, `life-dashboard`, `pubpdf`, `education`,
`q_cash`, `cinema`, `wifi-saver`, `captain-honesty`, and any that follow).

Every open research question across the portfolio — "which host is
production?", "are the voice licenses cleared?", "does this pass EAA?" —
lives in one markdown table in this repo instead of scattered across Notion
pages, Airtable bases, Linear projects, Slack threads, or someone's head.
This repo replaces those tools with **git + markdown + CI**:

- **Zero cost.** No SaaS seats, no per-user pricing, no vendor lock-in.
- **Full audit trail.** Every change to a research thread is a PR with a
  diff, an author, a timestamp, and (via `git blame`) a permanent history of
  who said what and when — no silent edits.
- **One source of truth.** If a thread isn't in `docs/TABLE2_RESEARCH_LEDGER.md`,
  it doesn't exist yet as far as the portfolio is concerned. If it's in
  there without an owner or a kill criterion, CI will not let it merge.

See [`docs/PURPOSE.md`](docs/PURPOSE.md) for the "why" — the specific risks
this repo exists to mitigate.

## Repo layout

| Path | Purpose |
|------|---------|
| `docs/TABLE2_RESEARCH_LEDGER.md` | **The ledger.** One markdown table, one row per research thread. This is the source of truth. |
| `docs/PURPOSE.md` | Why this repo exists: the risks it mitigates and how it ties to portfolio prosperity. |
| `docs/ACTIVE_VS_NEEDED.md` | A manually-maintained roll-up view of the ledger, grouped by Status (Active / Needed / Done & Killed). |
| `docs/CASH_ENGINES.md` | A manually-maintained roll-up view of the ledger, grouped by which cash engine (A–E) each thread unblocks. |
| `scripts/check-ledger.js` | CI lint script — parses the ledger table and fails the build if the schema is violated (see below). |
| `scripts/generate_digest.sh` | Generates the weekly research digest (open threads, overdue items, Lab-tag count) for the weekly review issue. |
| `.github/workflows/lint-ledger.yml` | CI workflow that runs `scripts/check-ledger.js` on every PR touching the ledger. |
| `.github/ISSUE_TEMPLATE/weekly-review.md` | Issue template for the weekly research review (see `docs/PURPOSE.md`). |

## How to add a research thread

1. Open `docs/TABLE2_RESEARCH_LEDGER.md` and add a new row to the table,
   using the next sequential `ID`.
2. Fill in every column. In particular:
   - **Status** must be one of (lowercase, exact match): `active`, `needed`,
     `blocked`, `done`, `killed`.
   - **Owner** must never be blank. If there's no named owner yet, use the
     placeholder `@principal-architect`.
   - **Unblocks which cash engine** must be one or more of `A`, `B`, `C`,
     `D`, `E` (comma-separated if more than one). See the legend below.
   - **Kill criteria** must never be blank. If there truly isn't one yet,
     use the literal text `None - continue until milestone`.
3. Open a PR. CI (`scripts/check-ledger.js` via `.github/workflows/lint-ledger.yml`)
   will fail the build if `Status`, `Owner`, `Unblocks which cash engine`, or
   `Kill criteria` is missing, blank, or contains an invalid value.
4. If the thread is `active` or `needed`, also add it to the relevant
   section of `docs/ACTIVE_VS_NEEDED.md` and to the relevant cash-engine
   section of `docs/CASH_ENGINES.md`, in the same PR.

## How to close a thread

1. In `docs/TABLE2_RESEARCH_LEDGER.md`, set the row's **Status** to `done`
   or `killed`.
2. Fill in **Evidence / source** (what proved it out, or what killed it) and
   make sure **Kill criteria** reflects the actual outcome.
3. Move the row out of the Active/Needed sections of
   `docs/ACTIVE_VS_NEEDED.md` and into the "Done / Killed" section.
4. Open one PR containing both changes — the ledger row and the roll-up
   move happen together, never in separate PRs.

## Running the weekly digest locally

```bash
bash scripts/generate_digest.sh
```

This regenerates the same summary used for the weekly review issue
(`.github/ISSUE_TEMPLATE/weekly-review.md`): counts by status, overdue
threads, and the count of Lab-tag (`E`) items that are still `needed`
(not yet started) — the headline metric from `docs/PURPOSE.md`.

## Cash engine tag legend

| Tag | Engine |
|-----|--------|
| A | Publishing OS |
| B | Creator tools |
| C | Operator tools |
| D | Fall-2026 education |
| E | Lab (no cash this quarter) |
