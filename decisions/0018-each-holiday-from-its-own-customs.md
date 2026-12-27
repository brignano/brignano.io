# ADR-0018: Each holiday comes from its own customs, one at a time

**Status:** accepted · 2026-12-24 · #499 · amends ADR-0007 (Kwanzaa and New Year's have no band)

## Context

Christmas week's snow (ADR-0016) works all over the page because snow lands on
things. A first Kwanzaa version copied that: a woven strip under the header and
on every line, a glow, a kinara on every page. Anthony turned it down as
overdone and "cookie cutter": each holiday has to be specific to that holiday
and that culture.

## Decision

Start from something people actually do on that day, and put that one thing in
one place on the home page. Nothing repeats down the page or on other pages
unless, like snow, that is how the real thing behaves. Holidays move over one
at a time; the rest keep their band.

- **Kwanzaa:** people ask "Habari gani?" and the answer is the day's principle.
  The page asks, and the visitor answers by lighting the day's candle: pick up
  the burning taper and the page goes dark except where its flame shines; touch
  the wick and the candle catches, its light reaches across the dark and shows
  the principle, then spreads until the page is back (`lib/candlelight.ts`). A tap or Enter does it without
  dragging. The candles for the days before are already lit.
- **New Year's:** the Times Square ball on its pole and the time left where the
  visitor is. Grab the ball and it follows your hand down the whole screen as
  night falls and the count runs down; let go and it drops, as hard as it was
  thrown, and the fireworks go up at once and spell the year
  (`lib/ball-drop.ts`, `lib/fireworks.ts`). It comes down by itself in the last
  minute of the year.
- **It answers your hand, not a button.** First tries were a button that showed
  the answer and a button that started a ten-second wait. Anthony turned both
  down. The snow works because it reacts the moment you touch it and is fun to
  do twice, so that is the test for every holiday. Taps and Enter still work.
- New Year's now starts on Dec 31 (it was Dec 26, alternating with Kwanzaa by
  day), so the candles don't skip days. On Dec 31 and Jan 1, which are both, a
  visitor sees one of them. In 2026 it is New Year's on both days.
- Reduced motion: no fireworks, flicker or dark; the words change.

These are real controls with words, so screen readers and keyboards get them
too. A close button hides each one until the next holiday, as it does the bands, and the home page then moves up into its space.

## Consequences

A holiday like this is a component listed in `SPOTS` in
`components/holiday-band.tsx`. Its space on phones is held in `app/globals.css`
before the first paint. Sources are noted beside the facts in the code.
