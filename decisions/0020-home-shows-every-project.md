# ADR-0020: The home page's first screen is a card that flips between projects

**Status:** accepted · 2026-12-28 · amends ADR-0019 (the map's spot, the order on phones, the mountain's tap)

## Context

ADR-0019 put a traffic map in the first screen. People enjoy it, but it made
traffic look like the only thing Anthony builds, and he keeps adding projects.
Tapping the mountain restarted the snowboarder's run, which looked like a bug.

## Decision

- One card in the map's spot, turned by hand, with six projects. Tabs were
  turned down as dull; big Next and Back buttons as noisy.
- Every card is something to do, not a description. Traffic is first because it
  needs no explaining.
- It never turns by itself, and never starts on a random card: a page that
  changes on its own is hard to read and to share.
- Only things a visitor can use get a card. Standby waits until it is built.
- Names, links and the project count come from `projects` in `lib/constants.ts`.
- The cards after the first load when someone reaches for them.
- On phones the order is now who, one short line, Resume and Get in touch, then
  the card, with a slimmer header, so the picture shows on the first screen. The
  chat button stays away at the top of that page. Lower down it follows the rule
  every page already had: hidden while scrolling down, back on scrolling up.
- On the mountain, each person answers their own tap and carries on: a jump, or a
  slip caught by the rope. The page doesn't point it out.

## Consequences

- A new project needs a scene of its own to be on the home page.
- Breakeven's odds, HostStats' example and what the Card prints are copied by
  hand (`lib/odds.ts`, `components/deck/`). Change them there when they change.
- While a holiday has its own row (Kwanzaa, New Year's), a phone's first screen
  ends at the top of the card. Hiding the row brings the picture back up.
