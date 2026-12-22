# ADR-0013: "Work I'm proud of" is three of my own projects and one from work

**Status:** accepted · 2026-12-22 · #473 · amends ADR-0011 (the list and its order)

## Context

ADR-0011 made "Work I'm proud of" one mixed list of four: ATLAS, Driftwood,
the GitHub Enterprise Cloud migration, Standby. Anthony read it as three of
four being day-job work: Driftwood's row ("Developer tool") read like
something from the day job. He wants three of his own and one from work.

## Decision

The list in `lib/proud.ts` is Driftwood, Homelab, Standby, then ATLAS. Each
row says whose it is in its own words ("My own tool", "I run my own
servers", "My newest idea", "My day job"), not with group labels, which he
found cheesy. A row whose link stays on the site (Homelab's
/projects/homelab) opens in place with a → instead of ↗.

The migration story leaves the home page; it stays on /notes and on the resume.

## Consequences

- Four rows still. Swapping one keeps the split: three of his, one from work.
- ADR-0011's row shape, header link and footer line are unchanged.
