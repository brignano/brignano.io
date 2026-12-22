# ADR-0015: The homelab page tells how it grew, one chapter at a time

**Status:** accepted · 2026-12-22 · #481 · amends ADR-0012 (what the page shows)

## Context

The first 3D page (ADR-0012) was six rooms with one thing to try in each.
Anthony asked whether it was memorable or "just a 3D click through". A second
preview made last November's power cut the whole page; he found that too
focused on one fix. He wanted how the homelab developed and evolved, and
something he can keep adding to.

## Decision

- The page is a timeline from the empty box to today. A slider, Back and Next
  move through it, and rooms move in and out of the same 3D model.
- Each chapter says what changed and the decision behind it. The power cut is
  one chapter, and the page goes dark with it.
- The story is data in `lib/homelab-chapters.ts`. Dates and facts come from
  the homelab's setup log.
- Everything ADR-0012 keeps off the page stays off it. Things that have since
  been removed may appear as history, shown leaving.

## Consequences

- A change worth telling becomes one new entry instead of an edit to old
  words, so chapters don't go stale. The "In the box today" list follows from
  them.
- A new kind of room still needs a drawing in `lib/homelab-scene.ts`, and the
  box has six spots.
- The page changes the site's theme for the power cut and puts the visitor's
  own back when they leave that chapter or the page.
