// The home page's "Work I'm proud of": one short list, day job and own
// projects mixed, ordered by what Anthony would show first (ADR-0011). No
// groups or labels: each row's link says where it goes. Case studies open
// their story on /notes; own projects open their own site. Copy lives with
// the thing it describes: `home` in lib/work.ts or lib/constants.ts.
//
// Keep it to four: three of his own projects and one day-job story. Everything else is one tap away on /notes and /projects.
import { caseStudies } from "@/lib/work";
import { projects } from "@/lib/constants";
import { noteHref } from "@/lib/notes-path";

export interface ProudItem {
  slug: string;
  kicker: string;
  headline: string;
  line: string;
  href: string;
  label: string;
  external: boolean;
}

// Three of Anthony's own, then one from the day job (his ask, 2026-12-22).
// Rows say whose they are in their own words, never with group labels.
const ORDER: { kind: "story" | "project"; slug: string }[] = [
  { kind: "project", slug: "driftwood" },
  { kind: "project", slug: "homelab" },
  { kind: "project", slug: "breakeven" },
  { kind: "story", slug: "atlas-developer-platform" },
];

export const proudOf: ProudItem[] = ORDER.map(({ kind, slug }) => {
  if (kind === "story") {
    const study = caseStudies.find((s) => s.slug === slug);
    if (!study) throw new Error(`proudOf: no case study "${slug}"`);
    return {
      slug,
      ...study.home,
      href: noteHref(slug),
      label: "Read the story →",
      external: false,
    };
  }
  const project = projects.find((p) => p.slug === slug);
  const link = project?.links?.[0];
  if (!project?.home || !link)
    throw new Error(`proudOf: project "${slug}" needs home copy and a link`);
  return {
    slug,
    ...project.home,
    href: link.url,
    // A link inside the site (/projects/homelab) opens in place.
    label: link.url.startsWith("/") ? `${link.label} →` : `${link.label} ↗`,
    external: !link.url.startsWith("/"),
  };
});
