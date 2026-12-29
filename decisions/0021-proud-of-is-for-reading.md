# ADR-0021: "Work I'm proud of" is four stories to read

**Status:** accepted · 2026-12-29 · #515 · amends ADR-0011, ADR-0013, ADR-0014 and ADR-0017 (the home page's list)

## Context

The list began as stories that opened in Notes. ADR-0011 to ADR-0017 turned
it into mostly side projects, each row opening a product. ADR-0020 then gave
every project a card in the first screen, so Driftwood and Traffic showed up
twice and only one row in four led to something to read. Anthony wants the
section to get people reading about work he's proud of.

## Decision

- Every row opens a note, and says how long it takes to read. "All N notes"
  sits beside the heading.
- No row opens a product. The cards show the projects.
- Four rows, two from the day job and two of his own: ATLAS, the blackjack
  coach, the GitHub migration, five homelab lessons. The rule of three of his
  own and one from work (ADR-0013) made up for a page with no project cards.
- The line under the list linking to Notes and Projects goes: both links are
  already on the page. "Climbing and snowboarding." above the mountain stays;
  the mockup dropped it as a repeat of "Say hello" and Anthony wanted it back.
- The order of the page stays: who, the cards, the stories, the mountain, say
  hello.

## Consequences

- `lib/proud.ts` picks the stories. Titles, reading times and the count come
  from the notes, so they can't go stale. An unpublished pick fails the build.
- A project gets on the list by having a story worth reading, not by shipping.
- ADR-0017's order for /projects still holds.
