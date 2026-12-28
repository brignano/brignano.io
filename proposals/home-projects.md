Status: building · #512 · ADR-0020

# Home page: a card for every project

## Problem

The first screen showed one project, the traffic map, so a visitor could leave
thinking traffic is all Anthony builds. He keeps adding projects and wants room
for them up front, each as good as the map. Tapping the mountain also threw the
snowboarder back to the top mid-run, which felt broken.

## Proposal

- The map's spot becomes a card that flips from project to project. Each opens
  with its name and one plain line, then something small to do:

  | Card | What you do |
  |---|---|
  | Traffic | Tap the road you get stuck on |
  | Driftwood | Find the red piece and undo the update that broke it |
  | Guidebook | Follow the marker to invite someone to a team |
  | Breakeven | Hit or stand, then see 100 hands of each |
  | HostStats | Find the empty nights too short to book |
  | Card | Run the business card |

- A title says what you are looking at: "What I build on the side". Small arrows
  and "1 of 6" sit beside it. A phone can swipe.
- On a phone the picture shows without scrolling, under Resume and Get in touch.
- Tapping the snowboarder makes them jump; tapping the climber makes them slip
  onto the rope. The page doesn't mention it.

Wireframe: [`wireframes/home-projects.html`](wireframes/home-projects.html).
Reasons, and the options turned down: [ADR-0020](../decisions/0020-home-shows-every-project.md).

## Adding a card

Add its line to `CARDS` in `lib/side-projects.ts`, a scene beside the others in
`components/deck/`, and its name in `components/deck/rest.ts`. The build fails if
one is missing. Then add it to `scripts/safari-check.mjs`.

## How we'll know

After two months in Google Analytics: how many visitors turn a card
(`project_card_turned`), play one (`project_card_played`) and open a project
(`project_link_clicked`), and whether quick exits on phones went down.

## Out of scope

A Homelab card, and a card for anything a visitor can't use yet.
