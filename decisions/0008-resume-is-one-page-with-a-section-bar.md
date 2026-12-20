# ADR-0008: The resume is one page with a section bar, not tabs

**Status:** accepted · 2026-12-20 · issue #417 · wireframe
[resume-phone-nav.html](../proposals/wireframes/resume-phone-nav.html)

## Context

On a phone, the bar of section links under the header on /resume was a row
of pill buttons. It read as filters, not as a way to move around the page,
and two of its five labels sat off the right edge with nothing showing that
it scrolled sideways. The page was about 6½ phone screens long. Anthony
asked whether real tabs that swap the content would work better.

## Decision

- **One scrolling page.** Every section stays on it; nothing sits behind a
  tab.
- **The phone bar is navigation.** Four short labels (Experience,
  Leadership, Skills, Education) share the full width, so none is off
  screen, and the section you're reading is underlined as you scroll. The
  desktop sidebar's "On this page" list marks it the same way.
- **Older roles and leadership entries are one row each** until tapped. The
  current role stays open.
- **Projects is one line under Education**, not a stop of its own.

## Options turned down

- **True tabs** (Experience / Skills / Background swapping in place):
  shorter screens, but most visitors never tap past the first tab, and
  find-in-page and print only see one tab.
- **Glance first, no bar** (big figures and a short career ladder up top):
  strong first impression, but no quick way to jump to Skills, and the
  headline figures would be a new claim to keep true.

## Consequences

- People can still read the whole resume top to bottom, or jump straight to
  a section.
- Browser print and /resume.pdf don't change: closed rows still print in
  full, and the bullet caps still apply.
