# How my homelab grew: a timeline

Status: shipped; how it opens and what a tap does changed in [ADR-0023](../decisions/0023-homelab-opens-on-today.md)
Issue: #481 · Wireframe: [homelab-timeline.html](wireframes/homelab-timeline.html) · Decision: [ADR-0015](../decisions/0015-homelab-page-is-a-timeline.md)

## What visitors get

`/projects/homelab` opens on an empty box in June 2026. A slider, Back and
Next move through eight chapters to today. Rooms move in and out of the 3D
model, and each chapter says what changed and what I decided. In November the
power goes out and the page goes dark; turning it back on shows two rooms that
stayed off, and why. Below, "In the box today" lists each room and links back
to when it arrived.

## Approach

- `lib/homelab-chapters.ts` is the whole story: rooms, chapters and what each
  one adds or removes. The slider, words, list and share card read it.
- `components/homelab-timeline.tsx` owns the order things happen in and sends
  the model one description of the world at a time. `lib/homelab-scene.ts`
  only draws it, so the page works without WebGL.
- Dragging past the power cut waits before going dark, so the page never
  flashes.

## Rejected

- **Six rooms to click (the first page):** nice to look at, but nothing to
  remember.
- **The power cut as the whole page:** a good moment, too narrow for a
  homelab, and guessing what broke asks visitors to know the setup already.

## Cost

Size M. No new dependency. $0 to run.
