// The home page's "Work I'm proud of": four stories to read, two from the day
// job and two of Anthony's own (ADR-0021). Every row opens a note, never a
// product: the cards above already show the projects (lib/side-projects.ts).
//
// Keep it to four. Titles come from the note unless they need a headline that
// reads on its own; reading times are worked out from the text. Lines state
// only what the note says.
import { getNotes } from "@/lib/notes";

interface Pick {
  slug: string;
  kicker: string;
  headline?: string;
  line: string;
}

const PICKS: Pick[] = [
  {
    slug: "atlas-developer-platform",
    kicker: "Developer platform",
    headline: "Putting everything an engineer needs in one place",
    line: "I'm the tech lead of ATLAS, The Hartford's developer platform. What was broken, how it caught on, and what I learned.",
  },
  {
    slug: "blackjack-coach",
    kicker: "Blackjack",
    line: "My friends play a lot of blackjack. I wanted to know why a play is right, so I built the coach I wanted.",
  },
  {
    slug: "github-enterprise-cloud-migration",
    kicker: "Migration",
    headline: "Moving 10,000+ code repositories while everyone kept working",
    line: "I designed and led The Hartford's move to GitHub Enterprise Cloud. Moving the code was the easy part.",
  },
  {
    slug: "what-my-homelab-taught-me",
    kicker: "Home server",
    line: "Dashboards that looked fine and weren't, a backup drive that didn't come back, and what fixed each one.",
  },
];

export async function getProudOf() {
  const notes = await getNotes();
  return PICKS.map(({ slug, kicker, headline, line }) => {
    const note = notes.find((n) => n.slug === slug);
    if (!note) throw new Error(`getProudOf: no published note "${slug}"`);
    return {
      slug,
      kicker,
      headline: headline ?? note.title,
      line,
      href: note.href,
      minutes: note.readingTime,
    };
  });
}
