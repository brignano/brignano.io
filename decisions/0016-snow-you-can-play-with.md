# ADR-0016: Christmas week snows on the page, and you can play with it

**Status:** accepted, amended by ADR-0022 (it snows all winter, and a snowman replaces the self-rolling ball) · 2026-12-23 · #494 · amends ADR-0007 (Christmas week has no band)

## Context

ADR-0007 kept each holiday inside a drawn band under the header, because the
first theme's floating art covered text and got in the way of clicks
(ADR-0001). Anthony then found the band is only a picture to look at. The
holiday effects he likes (Claude's desktop app, where snow builds up on the
text box and rolls into a snowball; Google's "let it snow" search page, which
you wipe clear) react to the page and to the person.

He tried a first version, where you dragged the snow and the band stayed. He
expected the snow to move just by passing over it, and wanted the holiday to
belong to the whole page rather than sit in a banner.

## Decision

The holiday can touch everything and block nothing. For Christmas week:

- **No band.** The page is the scene, top to bottom: lights hang from the
  header, snow falls and settles through the page, and trees stand on the
  footer's line. Lights and trees are on every page; the snow is home only.
- **Snow moves when you pass over it.** It rolls into a ball ahead of the
  pointer, off the edge and on to the next thing. A ball that rolls into
  another hops on top and becomes a snowman. No click needed; a ball at rest can
  still be picked up. On a phone, a sideways swipe along the snow does the same
  and up and down still scrolls (`lib/snow.ts`).
- **Snow is seen landing.** Everything starts bare. When a button or line comes
  on screen, flakes fall on it and build up into an even blanket
  over about 25 seconds, up to a set depth; what it has collected is still there when you scroll back. (Finished mounds popping in
  looked wrong on a phone.)
- **It shows itself once.** Once per visit, a small ball rolls a little way along
  the first button by itself, because on a phone nothing else says the snow can
  move. No words, and not for anyone who has already moved some.
- **Nothing is covered.** Falling and settled snow is behind the content. A
  ball at rest never covers words or controls: where it would, it crumbles.
- **One switch.** A snowflake button beside the theme button turns all of it off
  and back on. It is there only that week, and the choice is remembered.
- **Reduced motion:** nothing falls or moves; a still dusting stays.
- It is all decoration: hidden from screen readers, with no keyboard version.

Every other holiday keeps its band until Anthony decides on this direction.

## Consequences

An element catches snow by carrying `data-snow`. Without the band the
"days to Christmas" line is gone. Another holiday can get one thing to play
with under the same rules; each is its own decision.
