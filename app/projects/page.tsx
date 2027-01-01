import type { Metadata } from "next";
import BreadcrumbSchema from "@/components/breadcrumb-schema";
import ProjectCard from "@/components/project-card";
import ProjectSheetProvider from "@/components/project-sheet";
import { PROJECTS_LEAD, projects } from "@/lib/constants";

const TITLE = "Projects — Anthony Brignano";
const DESCRIPTION =
  "Things I build on my own time: Driftwood, which shows what broke when an app fails on AWS; Standby, which keeps a team shipping when a vendor goes down; Guidebook, step-by-step help on any website; and more.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/projects" },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "https://brignano.io/projects",
    type: "website",
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
};

const PROJECTS_BREADCRUMBS = [
  { name: "Home", url: "https://brignano.io" },
  { name: "Projects", url: "https://brignano.io/projects" },
];

// `product` is something you can go use; `practice` is how the work gets made.
// Splitting them keeps the tooling honest — it's real and public, but nobody is
// installing my homelab, and listing it beside a live app would flatten both.
const products = projects.filter((p) => p.kind === "product");
const practice = projects.filter((p) => p.kind === "practice");

// Both groups share one grid, so their card edges line up down the page.
const GRID = "grid lg:grid-cols-3 md:grid-cols-2 grid-cols-1 gap-4 lg:gap-6";

export default function Projects() {
  return (
    <>
      <BreadcrumbSchema items={PROJECTS_BREADCRUMBS} />
      <ProjectSheetProvider projects={projects}>
      <main className="max-w-6xl mx-auto md:px-16 px-6 mt-16 pb-12">
        <header className="mb-12 md:mb-16 max-w-3xl">
          <h1 className="font-sans text-4xl sm:text-5xl mb-4">
            Projects
          </h1>
          <p className="text-ink-soft text-lg">
            {PROJECTS_LEAD} Open any one for the details, or{" "}
            <a
              href="https://architecture.brignano.io"
              target="_blank"
              rel="noopener noreferrer"
              className="text-interactive-ink hover:underline underline-offset-4"
            >
              see how each one works in one picture
              <span aria-hidden="true" className="ml-1">
                ↗
              </span>
            </a>
            .
          </p>
        </header>

        <section className="mb-12 md:mb-16">
          {/* Headings must descend in order for assistive tech; the cards are
              h3s, so the grid needs an h2 even though it shows no title. */}
          <h2 className="sr-only">Products</h2>
          {/* Every card is the same size, whatever the count: a short last row
              starts at the left and leaves the rest of it empty. */}
          <div className={GRID}>
            {products.map((project) => (
              <ProjectCard key={project.slug} project={project} />
            ))}
          </div>
        </section>

        {practice.length > 0 && (
          <section className="pt-8 md:pt-10 border-t border-line">
            <h2 className="font-sans text-2xl sm:text-3xl mb-2">
              How the work gets made
            </h2>
            <p className="text-ink-soft mb-6 max-w-2xl">
              The setup underneath the projects above, public because the
              write-ups are useful.
            </p>
            <div className={GRID}>
              {practice.map((project) => (
                <ProjectCard key={project.slug} project={project} variant="row" />
              ))}
            </div>
          </section>
        )}
      </main>
      </ProjectSheetProvider>
    </>
  );
}
