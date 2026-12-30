# ADR-0022: It snows all winter, and four holidays stay

**Status:** accepted · 2026-12-29 · #517 · replaces most of ADR-0007 and ADR-0018, amends ADR-0016

## Context

The site had 20 holiday themes, on for about 132 days in 2027. Anthony found
that overkill. The part he likes is the snow, and a snowman he can click, like
the one in Claude Code. The snow belonged to Christmas week, so it stopped on
Dec 25, and on a phone the flakes were small and nothing said you could play.

## Decision

- **Snow is winter, not a holiday.** December through February on the home page,
  on phones too. It falls fully for 45 seconds, then eases off to a third.
- **A snowman stands beside the buttons.** Tap him and he throws a snowball at
  the photo, the headline, a number or a button. It lands behind the words and
  slides off. Once per visit he throws one by himself, which replaces the small
  ball that rolled along a button.
- **Four holidays stay, his pick:** Christmas (Dec 15 to 25, lights and trees),
  New Year's (Dec 31 to Jan 2, the ball drop), the Fourth of July (Jul 2 to 5)
  and Halloween (Oct 25 to 31), the last two with their drawn picture. The other
  16 are gone, with their art.
- **The rest of the year is plain.** No leaves, no summer theme.
- **The visitor's date decides, not their location.** A lookup would cost
  privacy for little. Someone in Australia sees snow in their summer.
- **The header's snowflake turns off the snow**, and Christmas with it. Its place
  is held from the first paint. New Year's, July 4 and Halloween keep their own
  close button.
- **Reduced motion:** the snow lies still. The snowman still answers a tap, but
  nothing flies: the splat shows where it lands, then goes.

## Consequences

About 101 days of 2027 have something on them, 11 of them outside winter. A new
holiday needs a reason to be a fifth. `/?holiday=winter` previews plain snow,
`christmas`, `new-year`, `independence-day` and `halloween` the holidays, and
`off` none.
