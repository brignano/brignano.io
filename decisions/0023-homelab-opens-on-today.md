# ADR-0023: The homelab page opens on today, and you can go inside the rooms

**Status:** accepted · 2026-12-30 · #521 · amends ADR-0015 (where the page starts and what a tap does)

## Context

Anthony called the homelab page "okay" and asked for a visitor's click-through.
It opened on an empty grey box, the model stayed small and nearly the same in
every chapter, and tapping a room jumped back in time, which nothing explained.
On a phone "My call" was cut off and the chat button covered the words. He
approved a [working mockup](https://claude.ai/artifact/REncLJSQUi75qcNtv5Lm2y).

## Decision

- **It opens on the box today**, with the rooms named and one button, "Watch it
  grow". The last chapter ends there too.
- **The camera goes in close** on what a chapter is about. What leaves is seen
  working first.
- **A tap on a room, or its name, goes inside it.** "Whole box" returns to the
  same place, "Next room" moves on. This replaces the "In the box today" list,
  which now shows only where the 3D can't run.
- **One row of controls.** The chat button is hidden on this page on phones.

## Consequences

- The still that stands in for the model is the full box, so it has to be
  retaken when a room is added (`scripts/homelab-stills.mjs`, which also writes
  where the names go).
- The first chapters' story and the rules in ADR-0012 and ADR-0015 on what stays
  off the page are unchanged.
