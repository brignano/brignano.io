# ADR-0012: The homelab gets one 3D page, and it leaves private details out

**Status:** accepted · 2026-12-22 · issue #462 · proposal
[homelab-3d.md](../proposals/homelab-3d.md) · wireframe
[homelab-3d.html](../proposals/wireframes/homelab-3d.html)

## Context

The homelab was one row with a server icon on /projects. Anthony wanted it to
be memorable, liked a 3D prototype, and asked where it fits best. It is also a
private box in his home.

## Decision

- It lives at `/projects/homelab`, opened from the Homelab row and linked from
  the homelab post. It is not on the home page.
- three.js is used directly and loads only on that page, on the
  visitor's first mouse move, scroll, tap or key. Until then a still stands in for it.
- The rooms show what the homelab is used for, in modest words. The page never
  shows hostnames, addresses, ports, remote access, the network, locks,
  cameras, or how anything is copied or backed up.

## Consequences

- The home page's weight doesn't change.
- The rooms are written by hand and can go stale when the homelab changes.
- A change to the scene means retaking the stills
  (`node scripts/homelab-stills.mjs`).
- three's version is bumped with the other npm dependencies; look at the page
  when it is.
