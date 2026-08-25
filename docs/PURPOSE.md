# Purpose

This repo exists because a portfolio of ~12 product repos generates open
research questions faster than any one person can hold in their head, and
those questions are worthless if they're unanswered, unowned, and
unfindable. `mangu-research` makes the portfolio's open questions
**auditable** — checked into git, reviewed in PRs, linted by CI — instead of
living in someone's memory, a Slack thread, or a Google Doc that hasn't
been opened since it was created.

It ties directly to prosperity: the weekly digest
(`bash scripts/generate_digest.sh`) tracks, among other things, the number
of Lab-tag (`E`) items that are `needed` — i.e. flagged as worth exploring
but not yet started. That number should trend down over time. A portfolio
that keeps adding Lab ideas without ever starting or killing them is
spending attention on speculation instead of the four engines that
currently make money (A–D). Watching that count is a cheap, concrete way to
catch that before it becomes a habit.

## The three risks this mitigates

**Research sprawl.** Without a single schema, every repo invents its own
way of tracking open questions (a TODO comment here, a Notion page there),
and nobody can see the whole portfolio's research load at once.
*Mitigation:* the ledger has one strict, enforced schema
(`docs/TABLE2_RESEARCH_LEDGER.md`) with a fixed column set and a CI lint
(`scripts/check-ledger.js`) that fails any PR violating it — there is
exactly one place a thread can live, and exactly one shape it can take.

**Unowned threads.** A question with no owner never gets answered — it just
ages until everyone assumes someone else is handling it.
*Mitigation:* the `Owner` column is mandatory and CI-enforced (never blank;
`@principal-architect` is the explicit fallback, not silence), and the
weekly review issue (`.github/ISSUE_TEMPLATE/weekly-review.md`) forces a
recurring pass over every open thread so an unowned or stalled item surfaces
on a cadence instead of by accident.

**Tool sprawl / knowledge loss.** Research tracked in a SaaS tool (Notion,
Airtable, Linear) is one canceled subscription, one departed teammate, or
one lost login away from disappearing, and it's invisible to `git blame`,
PR review, or search alongside the code it concerns.
*Mitigation:* everything lives in this git repo as markdown — versioned,
diffable, greppable, and readable by anyone with repo access forever, with
no separate account, seat, or export step required.
