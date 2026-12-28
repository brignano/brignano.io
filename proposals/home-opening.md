Status: shipped · #506 · ADR-0019, amended by ADR-0020

# Home page: something to touch first, a mountain last

## Problem

People who tap in from Facebook or Instagram often leave within seconds. The
first screen is only words, so there is nothing to try and little to remember.
Search is aimed at recruiters and technical people and has to stay as strong.

## Proposal

- The first screen keeps the photo, name, role and headline, then two numbers and
  a live map of Connecticut traffic. Tap a road sign and the answer appears there.
- Resume and Get in touch stay on a phone's first screen.
- After "Work I'm proud of" comes a full-width mountain with a snowboarder and a
  climber: the personal side, without a paragraph about it.
- Title, description, structured data, address and H1 don't change.

Wireframe: [`wireframes/home-opening.html`](wireframes/home-opening.html).
Reasons, and the options turned down: [ADR-0019](../decisions/0019-home-opens-with-something-to-touch.md).

## How we'll know

After two months in Google Analytics: fewer phone visits that end within seconds,
and how many visitors send `map_road_tapped`.

## Out of scope

A bouldering scene, other states on the map, and road numbers that update on
their own.
