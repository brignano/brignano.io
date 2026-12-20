# ADR-0007: Each holiday gets a drawn scene on the home page

**Status:** accepted · 2026-12-20 · issue #402 · wireframe
[holiday-moments.html](../proposals/wireframes/holiday-moments.html)
**Supersedes:** [ADR-0005](0005-holiday-is-a-greeting.md) and [ADR-0006](0006-holiday-only-bar.md)

## Context

ADR-0005 cut the holiday theme down to one amber bar with a greeting, and
ADR-0006 made that bar the only thing under the header. It was easy to miss
and looked the same for every holiday with a different emoji, so Anthony
found it meaningless. The first theme (ADR-0001) had the opposite problem:
art floating over the page covered text and got in the way of clicks and
keyboard focus. Two wireframe rounds that tried abstract cursor blocks read
as "digital", not festive.

## Decision

- **A drawn picture of the holiday** in a band between the header and the
  home page: pine trees, snow and lights for Christmas week; a menorah with
  tonight's candles lit for Hanukkah; a kinara with today's candles and a
  kente band for Kwanzaa; fireworks over a city for New Year's; leaves,
  pumpkins and wheat for Thanksgiving (lib/holiday-scenes.ts). Flat SVG,
  design-token colours only.
- **One line under it** that says something only that holiday has: days to
  Christmas, which night of Hanukkah, Kwanzaa's principle of the day, the
  countdown to midnight on New Year's Eve, and a close button that hides it
  for that holiday only. No card in the hero, and no "read more" link: the
  old Wikipedia links read oddly on a personal site and pointed some
  holidays at the wrong article (Christmas week went to "Winter festival").
- **The band is its own space**, never laid over the page, so it can't cover
  text or take clicks or focus. A pre-paint script marks `<html>` with the
  holiday so the band's height is held before the first frame and nothing
  jumps when it fills in.
- **Gentle motion:** lights and snow twinkle, candles flicker, fireworks
  burst, leaves sway. All of it stops under `prefers-reduced-motion`, and
  the close button hides it.
- **Every page:** the logo cursor takes the holiday's colour. The band is
  home only.
- Holidays without a scene yet get the line on its own in the same panel.
- No personal lines from Anthony.

## Consequences

Adding a scene is a function in lib/holiday-scenes.ts and its id in
`SCENE_IDS`. batch 1 added Lunar New Year, Valentine's Day, Eid al-Fitr, Pi Day, St. Patrick's Day and Holi; batch 2 added Easter, Earth Day, Eid al-Adha, Pride Month, Juneteenth and the Fourth of July; batch 3 added Halloween, Día de Muertos and Diwali, so every holiday now has one. Facts the scenes show (how
candles are placed and lit) are checked against a source and cited in the
code.
