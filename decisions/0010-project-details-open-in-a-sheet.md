# ADR-0010: Project details open in a sheet, not inside the card

**Status:** accepted · 2026-12-20 · issue #431 · wireframe
[project-details-sheet.html](../proposals/wireframes/project-details-sheet.html)

## Context

On /projects, Details expanded inside the card. Driftwood's phone card went
from 347px to 661px, and on desktop the grid stretched every card in the row
to 713px. Anthony asked for something that looks better and suggested a flip
card. The wireframe compared a sheet, a flip card and a page per project.

## Decision

- **Sheet** (Anthony's pick): design's `.dialog.sheet`, which comes up from
  the bottom on a phone and in from the right on a wide screen. One sheet per
  page (`components/project-sheet.tsx`); cards call it from Details.
- **History:** opening pushes `?p=<slug>`. Back closes the sheet, and a link
  with `?p=` opens that project. ✕, Esc and the backdrop go back one step
  too, so no stray entry is left.
- **Motion:** 320ms in and 220ms out on an iOS-style curve, with the backdrop
  fading alongside. The page behind holds still. The close animates in
  Safari as well. This is a local patch in `globals.css` until
  brignano/design#242 adds it to the design system.
- The phone sheet leaves out the picture, because the card already showed it.

## Consequences

- No card ever changes size, so the grid stays even.
- The flip card stays a possible later experiment.
- When design#242 ships, delete the "Project sheet" motion block in
  `globals.css` and the grab handle styles there.
