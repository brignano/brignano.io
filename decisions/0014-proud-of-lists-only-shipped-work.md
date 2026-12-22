# ADR-0014: "Work I'm proud of" lists only things people can use today

**Status:** accepted · 2026-12-22 · #475 · amends ADR-0013 (one row swapped)

## Context

ADR-0013 listed Driftwood, Homelab, Standby, then ATLAS. Anthony didn't want
to advertise Standby yet: it is a page looking for design partners, and
nothing has shipped. He also found the Driftwood row was about what it does
for him (his own repos) rather than what it does for anyone who uses it.

## Decision

- Standby leaves the list; Breakeven takes its place, because it is live and
  free for anyone today. Its row names it as a set of casino tools, never
  only pot odds.
- Driftwood's row says what it does for the person using it, and that
  Anthony built it.
- The list is now Driftwood, Homelab, Breakeven, then ATLAS.

## Consequences

- A project joins this list once people can use it, not while it is a page
  asking for interest. Standby can come back when it ships.
- Guidebook is the alternative to Breakeven if Anthony prefers it; swap the
  slug in `lib/proud.ts` and give it `home` copy.
