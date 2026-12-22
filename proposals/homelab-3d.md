# Look inside the homelab in 3D

Status: shipped, then replaced by the [timeline](homelab-timeline.md) (#481)
Issue: #462 · Wireframe: [homelab-3d.html](wireframes/homelab-3d.html) (approved 2026-12-22) · Decision: [ADR-0012](../decisions/0012-homelab-in-3d.md)

## What visitors get

`/projects/homelab`: the mini PC beside a coffee mug. "Look inside" lifts the
lid to show six rooms: movies, a spare desktop, health checks, a little smart
home, photos and a workshop. Picking a room moves in close, and each has one
thing to try. The Homelab row on /projects opens it, and the homelab lessons
post links to it.

Anthony tried a working prototype first (two rounds, 2026-12-22). The first
version had a chat assistant he no longer uses and oversold the rest. The
second takes its rooms from what the homelab repo runs.

## Approach

```mermaid
flowchart LR
  rooms[lib/homelab-rooms.ts: words] --> ui[components/homelab-explorer.tsx: buttons and state]
  rooms --> card[share card]
  ui -- "import() on first mouse move, scroll, tap or key" --> scene[lib/homelab-scene.ts: three.js]
  scene -- "room tapped" --> ui
```

- The buttons own the state, so the page works from a keyboard and without
  WebGL. The model only draws and reports taps.
- Shapes are built in code, so there are no model files. Colours are read from
  the design tokens and follow the theme.
- A still of the shut box shows first. The model loads on the first sign of a
  visitor, so a quick bounce never pays for it.
- A frame is drawn only while something moves. Reduced motion jumps straight
  to the end state.

## Rejected

- **On the home page:** its weight would slow the page everyone lands on.
- **In the /projects sheet:** dragging the model fights dragging the sheet shut.
- **react-three-fiber:** a second library for one scene.
- **Live data from the homelab:** it would open a path to a private box.

## Cost

Size M. One dependency (three), loaded on this page only. $0 to run. When what
the homelab does changes, edit the room by hand.
