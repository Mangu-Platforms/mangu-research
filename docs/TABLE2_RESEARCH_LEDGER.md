# Research Ledger

This is the canonical, portfolio-wide record of open research threads. Each
row is one question that has to be answered (or deliberately killed) before
some part of the Mangu Platforms portfolio can move forward. See
[`../README.md`](../README.md) for how to add or close a thread, and
[`PURPOSE.md`](PURPOSE.md) for why this ledger exists and how it's used.

Columns:

- **ID** — stable sequential identifier for the thread.
- **Thread** — short name of the research thread.
- **Product repo** — which portfolio repo this thread belongs to.
- **Question** — the open question in one sentence.
- **Status** — one of `active`, `needed`, `blocked`, `done`, `killed`.
- **Evidence / source** — what's been found so far, or where the answer will come from.
- **Owner** — who is responsible for moving this thread forward. Never blank.
- **Due** — target date for the next update or resolution.
- **Unblocks which cash engine** — one or more of `A` (Publishing OS), `B` (Creator tools), `C` (Operator tools), `D` (Fall-2026 education), `E` (Lab, no cash this quarter).
- **Kill criteria** — what would make this thread get killed, or the condition for closing it. Never blank.

| ID | Thread | Product repo | Question | Status | Evidence / source | Owner | Due | Unblocks which cash engine | Kill criteria |
|----|--------|--------------|----------|--------|-------------------|-------|-----|----------------------------|---------------|
| 1 | my_publishing Cloud Run vs Vercel canonical host | my_publishing | Which host is production? | active | Internal decision | @architect | 2026-08-25 | A | None - continue until milestone |
| 2 | Swarm-City apply-mode sandbox runner | swarm-city | How to run apply-mode safely? | needed | Not yet started | @architect | 2026-09-01 | C | If no demand |
| 3 | Letters MTA choice | letters | Which MTA (SendGrid, SES, Postmark)? | active | Comparison doc | @owner | 2026-08-26 | B | Choose one |
| 4 | Hathor copyright + single deploy path | hathor | Copyright ownership? | active | Legal review | @owner | 2026-08-27 | A | If not owned |
| 5 | Cashmere voice actor licenses | cashmere | Are voice licenses cleared? | needed | Not yet started | @owner | 2026-09-05 | B | If licenses not obtainable |
| 6 | life-dashboard Graph/SharePoint vs Drive | life-dashboard | Where to store data? | active | Tech spike | @architect | 2026-08-28 | C | Choose one |
| 7 | epubcheck + EAA | pubpdf | Does output pass EAA? | needed | Not yet started | @pubpdf-owner | 2026-09-10 | A | If fails |
| 8 | GRE 2026 official section list | education | Argument task may be gone? | active | ETS update | @owner | 2026-08-24 | D | Confirm |
| 9 | q_cash money-transmitter wall | q_cash | Licensing requirements? | active | Legal research | @owner | 2026-09-15 | C | If impossible |
| 10 | cinema public-domain year line | cinema | Which films are public domain? | active | Copyright research | @owner | 2026-09-01 | B | List created |
| 11 | wifi-saver legal path | wifi-saver | Is it legal to share Wi-Fi? | active | Legal opinion | @owner | 2026-08-30 | C | If illegal |
| 12 | Captain Honesty false-positive policy | captain-honesty | How to handle false positives? | needed | Not yet started | @owner | 2026-09-10 | B | Policy drafted |
