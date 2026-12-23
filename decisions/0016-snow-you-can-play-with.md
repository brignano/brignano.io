# ADR-0016: Christmas week snows on the page, and you can play with it

**Status:** proposed · 2026-12-23 · #494 · amends ADR-0007 (the holiday stays in its own band)

## Context

ADR-0007 kept each holiday inside a drawn band under the header, because the
first theme's floating art covered text and got in the way of clicks
(ADR-0001). Anthony then found the band is only a picture to look at. The
holiday effects he likes (Claude's desktop app, where snow builds up on the
text box and rolls into a snowball; Google's "let it snow" search page, which
you wipe clear) react to the page and to the person.

## Decision

The holiday can touch everything and block nothing. For Christmas week, on the
home page (`lib/snow.ts`):

- **Snow falls behind the content**, settles on real things (his photo, the
  buttons, the section lines) and can be scooped up, rolled into a ball, thrown
  and stacked into a snowman.
- **Only the snow takes the pointer**, in a strip above each ledge that ends
  before the next link or button. On full-width ledges a vertical swipe still
  scrolls. A ball at rest never covers words or controls: where it would, it
  crumbles.
- **One switch.** The band's close button stops the snow too. It pauses in a
  background tab, thins out on phones, and loads only while the holiday is on.
- **Reduced motion:** nothing falls or moves; a still dusting stays.
- The snow is decoration: hidden from screen readers, with no keyboard version.

The band and its line stay as they are for every holiday.

## Consequences

An element catches snow by carrying `data-snow`. Another holiday can get one
thing to play with under the same rules; each is its own decision.
