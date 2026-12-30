import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRightIcon } from "@heroicons/react/24/outline";
import BreadcrumbSchema from "@/components/breadcrumb-schema";
import HomelabTimeline from "@/components/homelab-timeline";
import { noteHref } from "@/lib/notes-path";

const TITLE = "How my homelab grew — Anthony Brignano";
const DESCRIPTION =
  "The story of the small server I run at home, from an empty box in June 2026 to today. Move through time and watch the rooms change in 3D.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/projects/homelab" },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "https://brignano.io/projects/homelab",
    type: "website",
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
};

const LINK =
  "inline-flex items-center gap-1 min-h-9 pointer-coarse:min-h-11 text-interactive-ink hover:underline underline-offset-4";

export default function Homelab() {
  return (
    <>
      <BreadcrumbSchema
        items={[
          { name: "Home", url: "https://brignano.io" },
          { name: "Projects", url: "https://brignano.io/projects" },
          { name: "Homelab", url: "https://brignano.io/projects/homelab" },
        ]}
      />
      {/* Pulled up into the header's bottom margin: the model brings its own
          space, and the slider and buttons under it belong on the first screen.
          Less so in Christmas week, when lights hang there (ADR-0016). */}
      <main className="max-w-6xl mx-auto md:px-16 px-6 pb-12 -mt-10 lg:-mt-16 [html[data-holiday=christmas]_&]:-mt-8">
        <HomelabTimeline />
        <p className="flex flex-wrap gap-x-6 gap-y-1 border-t border-line mt-10 pt-6">
          <Link href={noteHref("what-my-homelab-taught-me")} className={LINK}>
            Five things my homelab taught me
          </Link>
          <a
            href="https://github.com/brignano/homelab"
            target="_blank"
            rel="noopener noreferrer"
            className={LINK}
          >
            Source
            <ArrowUpRightIcon className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
          </a>
        </p>
      </main>
    </>
  );
}
