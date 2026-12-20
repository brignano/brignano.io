# ADR-0009: /coding puts Languages beside recent GitHub work, and the graph full width

**Status:** accepted · 2026-12-20 · issue #418 · wireframe
[coding-rework.html](../proposals/wireframes/coding-rework.html) ·
proposal [coding-rework.md](../proposals/coding-rework.md)

## Context

After the November condense, /coding paired Languages with On GitHub (the
last commit plus a year graph) in two columns. They were never the same
height. The graph's labels were unreadable at half width. And when the
anonymous GitHub call failed, which it did on the live site, the right
column shrank to only the graph. Anthony noticed the uneven columns and
asked whether the page was worth keeping. He chose to keep it and rework
the layout.

## Decision

- Two columns that end together: **Languages** and **Lately on GitHub**.
  The right column always has a number (public contributions in the last
  30 days), so it doesn't depend on the commit lookup.
- The contribution graph sits below them at **full width**.
- Language bars show a **share** next to the hours. WakaTime entries that
  aren't languages fold into Other, through a denylist in
  `components/stats/language-bars.tsx`.
- GitHub reads use `GITHUB_TOKEN` when it's set, log failures under
  `[coding]`, and fall back from the public activity feed to the newest
  commit on the most recently pushed public repo.

## Consequences

- The page makes no new request: the 30-day number reuses the graph's
  contributions data, from the same cache entry.
- The denylist needs a line whenever WakaTime invents a new non-language.
- Without `GITHUB_TOKEN`, the commit row can still go missing when GitHub's
  anonymous rate limit runs out. The page now logs it, and the rest of the
  column stays.
