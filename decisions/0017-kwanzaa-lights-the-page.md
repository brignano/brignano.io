# ADR-0017: Every holiday belongs to the page, each with its own idea; Kwanzaa lights it

**Status:** proposed · 2026-12-23 · #499 · amends ADR-0007 and ADR-0016

## Context

After trying Christmas week's snow (ADR-0016), Anthony asked for every holiday
to work that way: the same kind of experience, "very minimal but noticeable",
never in the way of using the site, and not "cookie cutter generic theming".

## Decision

**What every holiday shares** (`lib/holiday-pages.ts`): no band; it touches
everything and blocks nothing; one switch in the same place in the header turns
it all off and back on; reduced motion gets a still version; decoration is
hidden from screen readers. The switch's space is held before first paint.

**What it does is its own**, taken from something people really do on that day.
No idea is reused with new colours. Days of faith or remembrance get something
quiet to notice, not a toy. Holidays move over one at a time, in calendar
order; until its turn, a holiday keeps its band.

**Kwanzaa:** a kinara stands at the top of the home page, and on the footer's
line everywhere else. The candles for the days so far light one at a time, in
the traditional order, and the page warms a little with each. Beside it is the
day's principle. Pass over the candles and the flames lean away, and the words
name the candle you are on. Nothing puts one out. The page's lines are woven in
black, red and green, after the mkeka (mat) the kinara is set on.

- Facts come from officialkwanzaawebsite.org, noted in `lib/kwanzaa.ts`.
- That site asks that Kwanzaa's symbols not be mixed with another holiday's.
  New Year's used to alternate with it all week; it now starts on Dec 31, so
  Kwanzaa has Dec 26 to 30 to itself. On Dec 31 and Jan 1 a visitor sees one or
  the other, never both. In 2026 that is New Year's on both days.

## Consequences

Each holiday is a small change of its own: an entry in `lib/holiday-pages.ts`,
something drawn, and its band scene removed.
