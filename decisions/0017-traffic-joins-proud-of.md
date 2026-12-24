# ADR-0017: Traffic joins "Work I'm proud of", and Sites goes last on /projects

**Status:** accepted · 2026-12-23 · #496 · amends ADR-0014 (one row swapped)

## Context

Traffic (traffic.brignano.io) went public on 2026-12-23. Anthony wants his
most impactful projects first, on /projects and on the home page. Sites has a
narrower reach than the others, so it goes last.

## Decision

- /projects runs Driftwood, Traffic, Standby, Guidebook, Breakeven, HostStats,
  Card, then Sites.
- The home page's list is Driftwood, Traffic, Homelab, then ATLAS. Breakeven
  leaves it to keep the list at four, and stays on /projects.
- Traffic is marked beta, and its copy says the numbers are estimates: they
  haven't been checked against measured speeds.

## Consequences

- ADR-0014's rule still holds: everything on the home page's list can be used
  today.
- Breakeven keeps its `home` copy, so swapping it back is one line in
  `lib/proud.ts`.
