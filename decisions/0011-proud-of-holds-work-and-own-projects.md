# ADR-0011: "Work I'm proud of" holds day-job work and my own projects

**Status:** accepted · 2026-12-21 · #452 · amends ADR-0002

## Context

ADR-0002 gave the home page four sections, with day-job case studies under
"Work I'm proud of" and the featured side projects in a separate "On the
side" section below it. Read top to bottom, that said the only work worth
being proud of happens at the day job, and the things Anthony builds on his
own (Driftwood, Standby, Guidebook) came second.

## Decision

One section, "Work I'm proud of", with two labelled groups: "// at The
Hartford" (the three case studies, unchanged) and "// on my own" (the three
`featured` projects). Both use the same row: area, a headline that reads on
its own, one plain line, and the link. Own projects also show their status
pill, and their line says plainly how far along they are. Copy for those rows
is `home` on each project in `lib/constants.ts`.

The home page is now three sections: hero, work, sign-off.

## Consequences

- Day-job work still leads; own projects get the same weight of headline.
- A featured project needs a `home` entry with a headline that is true today
  and checkable. Without one the row falls back to its title and blurb.
- Still three featured projects. A fourth means dropping one, not growing the list.
