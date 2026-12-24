# ADR-0018: Each holiday comes from its own customs, one at a time

**Status:** proposed · 2026-12-24 · #499 · amends ADR-0007 (Kwanzaa and New Year's have no band)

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
  The page asks, the visitor gives the answer, and that lights the day's candle
  on the kinara. The candles for the days before are already lit.
- **New Year's:** the Times Square ball on its pole and the time left where the
  visitor is. It comes down by itself in the last minute of the year. A button
  gives anyone their own last ten seconds, with one short fall of confetti,
  which never takes a tap.
- New Year's now starts on Dec 31 (it was Dec 26, alternating with Kwanzaa by
  day), so the candles don't skip days. On Dec 31 and Jan 1, which are both, a
  visitor sees one of them. In 2026 it is New Year's on both days.
- Reduced motion: no confetti or flicker, and the ball is simply down.

These are real controls with words, so screen readers and keyboards get them
too. There is no off switch: they sit still, clear of everything else.

## Consequences

A holiday like this is a component listed in `SPOTS` in
`components/holiday-band.tsx`. Its space on phones is held in `app/globals.css`
before the first paint. Sources are noted beside the facts in the code.
