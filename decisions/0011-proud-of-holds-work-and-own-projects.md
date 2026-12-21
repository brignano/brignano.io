# ADR-0011: "Work I'm proud of" is one short list of day-job work and my own projects

**Status:** accepted · 2026-12-21 · #452 · amends ADR-0002

## Context

ADR-0002 gave the home page four sections, with day-job case studies under
"Work I'm proud of" and the featured side projects in a separate "On the
side" section below it. Read top to bottom, that said the only work worth
being proud of happens at the day job, and the things Anthony builds on his
own came second. A first try grouped both under one heading with "at The
Hartford" and "on my own" labels; Anthony found the labels cheesy and the
section too long.

## Decision

One list of four, mixed and ordered by what Anthony would show first
(`lib/proud.ts`): the ATLAS desktop app, Driftwood, the GitHub Enterprise
Cloud migration, Standby. No groups, no labels, no status pills. Every row
has the same shape: area, a headline that reads on its own, one plain line,
and a link. A case study opens its story on /notes; an own project opens its
site. Below the list, one line points to /notes and /projects for the rest.

The onboarding story, Guidebook and the "Beyond the platform" line leave the
home page. The first two are still on /notes and /projects.

The home page is now three sections: hero, work, sign-off.

## Consequences

- Day-job and own work carry the same weight; a row's link tells you what it is.
- Four rows. Adding one means taking one out.
- An own project on the list needs `home` copy in `lib/constants.ts` that is
  true today and honest about its stage.
