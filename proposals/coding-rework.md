# /coding rework: columns that end together

Status: building · issue #418 · wireframe [coding-rework.html](wireframes/coding-rework.html) (approved 2026-12-20) · decision [ADR-0009](../decisions/0009-coding-page-layout.md)

## Problem

The November condense ([coding-digest.html](wireframes/coding-digest.html),
273b57b) made /coding one short read, but a click-through on 2026-12-20 found
these problems:

- On desktop, Languages (~360px) and On GitHub (~200px) sat side by side at
  different heights, which left a hole in the right column.
- The year of contributions was squeezed into half a column, so its labels
  came out at about 7px.
- The "Last commit" row never showed on the live site. The anonymous GitHub
  events call fails quietly on Vercel.
- "Show all 50 languages" listed WakaTime file types and misdetections
  (AUTO_DETECTED, textmate, Image (png), Ezhil, …).
- The page no longer said why it exists. The earlier wording called public
  GitHub "the tip of the iceberg".

## Plan

- **Hero:** keep the number. The lede brings back the iceberg line. The stat
  line keeps daily average and best day; the "since" date stays in the lede
  so it is said once.
- **Row:** Languages (top five, hours and share) beside **Lately on GitHub**
  (last commit, then public contributions in the last 30 days). The 30-day
  number comes from the same contributions data as the graph, so the column
  stands even when the commit lookup fails.
- **Full width:** the contribution graph, a year on desktop and six months
  on phones.
- **Languages:** non-languages fold into Other through a denylist, and names
  that differ only by case are merged.
- **GitHub calls:** send `GITHUB_TOKEN` when it's set, log failures under
  `[coding]`, and fall back to the newest commit on the most recently pushed
  public repo.

## Not doing

- Bringing back Editors, Operating Systems or the Activity Types pie.
- Cards around sections, or a colour per language.
- The commit body or the "Browse files" button.
