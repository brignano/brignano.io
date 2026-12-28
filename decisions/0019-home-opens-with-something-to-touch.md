# ADR-0019: The home page opens with a map you can tap and ends on a mountain

**Status:** accepted · 2026-12-27 · amends ADR-0018 (where Kwanzaa and New Year's stand) · amended by ADR-0020

## Context

Many phone visits end within seconds. Many of those people
tap in from Facebook or Instagram, not a job search. The first screen was
words only: nothing to touch, and nothing to remember. It still has to work
for recruiters, and search should not change.

Seven mockups settled it. Cards, tiles, a guided set of steps and a page that
changed in place were all turned down: one page you scroll, with nothing to
click through, won.

## Decision

- The first screen says who (photo, name, role), what (the same headline), two
  numbers, and then shows a live map of Connecticut traffic. Tapping a road
  sign answers right there, with a link to that road on traffic.brignano.io.
- Resume and Get in touch stay on the first screen of a phone.
- After "Work I'm proud of" comes a full-width mountain: a snowboarder coming
  down through snowy trees, and a climber on dry desert rock with Joshua trees.
  No sun, moon or lamp: it is never a time of day. Then the photo and "Say hello."
- Both pictures are drawn on a canvas with the design tokens, in code that
  loads after the page. The words, signs and links are ordinary HTML.
- The state's outline and faint roads are in the page itself, so the map is there
  from the first paint and the cars settle onto it. On a slow phone the cars
  come about two seconds later; before this, the signs floated on nothing.
- The mountain starts rising the moment it is reached, fast at first.
- Both can be paused, stop off screen, and are still under reduced motion.
- The title, description, structured data, address and H1 are unchanged.
- Kwanzaa and New Year's get a row of their own above both halves, on wide
  screens too. Hiding one moves the whole first screen up together. (Above the
  map only, the two halves started at different heights.)

## Consequences

- The four facts become two, and the social icons leave the first screen. The
  icons are still in the footer.
- The roads and numbers are copied by hand from brignano/traffic
  (`lib/roads.ts`). When Traffic's estimates change, update both.
- Success is fewer quick exits on phones. `map_road_tapped` in Analytics shows
  whether people touch the map.
