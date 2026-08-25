---
name: Weekly Research Ledger Review
about: Weekly ritual to review, reassign, and update the research ledger.
title: "Weekly Research Ledger Review — YYYY-MM-DD"
labels: ["weekly-review"]
assignees: []
---

## Weekly Research Ledger Review

Run through this checklist every week to keep `docs/TABLE2_RESEARCH_LEDGER.md`
accurate and unblocked.

- [ ] Review every row in [`docs/TABLE2_RESEARCH_LEDGER.md`](../../docs/TABLE2_RESEARCH_LEDGER.md).
- [ ] Reassign any row still owned by the placeholder `@principal-architect` to a named owner.
- [ ] Run `bash scripts/generate_digest.sh` and paste its output below.
- [ ] Move any rows that are newly `done` or `killed` into `docs/ACTIVE_VS_NEEDED.md`.
- [ ] Call out any `Status = active` row tagged cash engine **E (Lab)** that has been active too long — make an explicit kill/promote decision for each one.

### Digest output

<!-- Paste the output of `bash scripts/generate_digest.sh` here. -->

```
(paste digest output here)
```

### Lab (cash engine E) rows needing a kill/promote decision

<!-- List any long-running active Lab-tagged rows here, with a decision: kill, promote, or keep watching (with a reason). -->

-
