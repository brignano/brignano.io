Status: building · issue #417 · PR #421

# Resume on phones: one page with a section bar that fits

## Problem

On a phone, the bar of section links under the header on /resume was a row
of pill buttons. It read as filters, not navigation, and Education and
Projects sat off the right edge with nothing showing that the bar scrolled
sideways. The page was about 6½ phone screens long.

## What gets built

- **Section bar:** four short labels (Experience, Leadership, Skills,
  Education) share the full width at 390px, so none is off screen. The
  section you're reading is underlined as you scroll; tapping a label jumps
  there, below the sticky header and bar.
- **Older roles and leadership entries:** one row each (title, then years ·
  team, or the role) with a chevron. Tapping the row's header opens the
  summary and highlights; the open text stays selectable. The current role
  stays open as before.
- **Projects:** one line under Education ("Education & projects").
- **Desktop:** the pinned sidebar stays; its "On this page" list marks the
  current section.
- **Print and /resume.pdf:** unchanged apart from the merged heading. Closed
  rows still print in full, with the same bullet caps.

## Options

Wireframe (phone 390px and desktop 1280px):
[wireframes/resume-phone-nav.html](wireframes/resume-phone-nav.html).

- **A. One page, a bar that fits:** chosen by Anthony.
- **B. True tabs** (Experience / Skills / Background swap in place):
  turned down. Most visitors never tap past the first tab, and
  find-in-page and print only see one tab.
- **C. Glance first, no bar** (big figures and a career ladder up top):
  turned down. No quick jump to Skills, and the figures are a new claim to
  keep true.

The decision is recorded in
[ADR-0008](../decisions/0008-resume-is-one-page-with-a-section-bar.md).
