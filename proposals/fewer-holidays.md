# Fewer holidays, and snow all winter

Status: building (Anthony picked the four on 2026-12-29; ADR-0022) · #517 · [mockup you can play with](https://claude.ai/artifact/AjgMtg2ZBgXQpGsAbkDC9H) ([kept here](wireframes/fewer-holidays.html))

## Why

The site has 20 holiday themes, on for about 132 days in 2027. Anthony finds
that overkill. The part he likes, the snow, runs only from Dec 15 to 25, and on
a phone its flakes are tiny and nothing says you can play with it.

## What changes

- **Snow is winter, not a holiday.** It runs from Dec 1 to the end of February.
  It falls for about a minute, then eases off to a few flakes. Phones get more
  and bigger flakes.
- **A snowman stands beside the buttons.** Tap him and he throws a snowball at
  the headline, the numbers, the photo or a button. It splats behind the words
  and slides off. He throws one by himself once, so people know. He replaces
  the small ball that rolled along a button by itself.
- **A few holidays stay.** Proposed: Christmas (Dec 15 to 25, lights and trees),
  New Year's (Dec 31 to Jan 2, the ball drop), the Fourth of July (Jul 2 to 5)
  and Halloween (Oct 25 to 31).
- **The other themes go**, with their drawings, dates and colours.
- **Nothing else from March to November.** No leaves, no summer theme.
- **The same for everyone.** Each visitor's own date decides, as it does now.
  No location lookup, so someone in Australia sees snow in their summer.

With that list, 101 days in 2027 have something on them. Outside winter it's 11.

## What stays the same

The snow covers no words and blocks no taps (ADR-0016), the header's snowflake
turns it off, and with reduced motion nothing falls or flies.
