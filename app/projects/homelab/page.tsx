import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRightIcon } from "@heroicons/react/24/outline";
import BreadcrumbSchema from "@/components/breadcrumb-schema";
import HomelabExplorer from "@/components/homelab-explorer";
import { noteHref } from "@/lib/notes-path";

const TITLE = "Inside my homelab — Anthony Brignano";
const DESCRIPTION =
  "A 3D model of the mini PC I run at home. Lift the lid and look around: movies, a spare desktop, health checks, a little smart home, photos and my own projects.";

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
          space, and the button under it belongs on the first screen. */}
      <main className="max-w-6xl mx-auto md:px-16 px-6 pb-12 -mt-6 lg:-mt-16">
        <h1 className="sr-only">Inside my homelab</h1>
        <HomelabExplorer />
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
