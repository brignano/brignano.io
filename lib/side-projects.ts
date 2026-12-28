// The cards in the home page's first screen (components/deck, ADR-0020), in the
// order they turn. Each needs a scene of its own there: something small to do
// that shows what the project does. Names and links come from `projects`.
// Traffic stays first: it needs no explaining. Leave out anything a visitor
// can't use yet (Standby) or that is private.
import { projects } from "@/lib/constants";

const CARDS = {
  traffic: "Where highways back up, and why.",
  driftwood: "Finds the update that broke your app.",
  guidebook: "Shows people where to click, on any website.",
  breakeven: "Teaches the odds behind every hand.",
  hoststats: "Finds the money Airbnb hosts miss.",
  card: "My business card, for your terminal.",
};
export type SideProjectSlug = keyof typeof CARDS;

export const sideProjects = (Object.keys(CARDS) as SideProjectSlug[]).map((slug) => {
  const project = projects.find((p) => p.slug === slug);
  const url = project?.links?.[0]?.url;
  if (!project || !url) throw new Error(`sideProjects: no project with a link for "${slug}"`);
  return { slug, title: project.title, what: CARDS[slug], url };
});
