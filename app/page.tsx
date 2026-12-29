import Image from "next/image";
import Link from "next/link";
import { DocumentTextIcon, EnvelopeIcon } from "@heroicons/react/24/outline";
import CountUp from "@/components/count-up";
import BreadcrumbSchema from "@/components/breadcrumb-schema";
import {
  heroMetrics,
  SITE_NAME,
  SITE_ROLE,
  SITE_TAGLINE,
} from "@/lib/constants";
import { getNotes, NOTES_LABEL, NOTES_PATH } from "@/lib/notes";
import { getProudOf } from "@/lib/proud";
import CtaLink from "@/components/cta-link";
import CaretText from "@/components/caret-text";
import Snowman from "@/components/snowman";
import Mountain from "@/components/mountain";
import ProjectDeck from "@/components/deck";
import RoadMapLines from "@/components/deck/road-map-lines";

const HOME_BREADCRUMBS = [
  {
    name: "Home",
    url: "https://brignano.io",
  },
];

export default async function Home() {
  const [stories, notes] = await Promise.all([getProudOf(), getNotes()]);

  return (
    <>
      <BreadcrumbSchema items={HOME_BREADCRUMBS} />
      <main>
        {/* First screen: who, what, and something to touch (ADR-0019, ADR-0020).
            The first card answers a tap right away; on a phone it shows without
            scrolling, under Resume and Get in touch. */}
        <section id="top" className="home-hero max-w-7xl mx-auto md:px-16 px-6">
          <div className="hero-who">
            {/* Who, before what. Someone who searched the name should see it
                confirmed, with a face, before the pitch. */}
            <div className="flex items-center gap-3 lg:gap-4 mb-2.5 lg:mb-5">
              <Image
                src="/headshot.jpeg"
                alt=""
                width={76}
                height={76}
                priority
                data-snow
                data-throw
                className="w-15 h-15 lg:w-19 lg:h-19 rounded-full object-cover border border-line"
              />
              <div>
                <p className="text-lg lg:text-[1.375rem] leading-snug font-bold tracking-tight text-ink">
                  Hi, I&apos;m {SITE_NAME}.
                </p>
                <p className="text-[min(0.875rem,3.3vw)] text-slate">{SITE_ROLE}</p>
              </div>
            </div>
            <h1 data-throw className="font-sans text-[min(2.125rem,8.7vw)] sm:text-5xl lg:text-[2.625rem] xl:text-[3.25rem] leading-[1.05]">
              <CaretText>{`${SITE_TAGLINE}.`}</CaretText>
            </h1>
            <dl className="flex gap-5 xl:gap-9 mt-2.5 lg:mt-5.5 leading-tight">
              {[
                { value: <CountUp value={heroMetrics[0].value} />, label: heroMetrics[0].label },
                { value: "2,000+", label: "devices run my desktop app" },
              ].map((fact) => (
                <div key={fact.label} className="flex flex-col-reverse">
                  <dt className="text-[min(0.8125rem,3.3vw)] lg:text-sm text-slate whitespace-nowrap">
                    {fact.label}
                  </dt>
                  <dd data-throw className="text-xl lg:text-[1.75rem] lg:leading-tight font-bold tracking-tight text-ink">
                    {fact.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <p className="hero-about text-[0.9375rem] sm:text-base lg:text-[1.0625rem] text-ink-soft text-pretty max-w-lg leading-normal sm:leading-relaxed">
            <span className="sm:hidden">Engineers write code. I build what ships it.</span>
            <span className="max-sm:hidden">
              Engineers write the code. I build the system that builds it, tests
              it, ships it, and tracks exactly what went out.
            </span>
          </p>

          <div className="hero-actions flex flex-wrap gap-2 sm:gap-3 items-center">
            <CtaLink
              cta="resume"
              location="hero"
              href="/resume"
              data-snow
              data-throw
              className="btn btn-lg btn-primary md:flex-shrink-0 max-sm:h-11 max-sm:min-h-11 max-sm:py-0 max-sm:px-3.5 max-sm:gap-1.5 max-sm:text-[0.9375rem]"
            >
              Resume
              <DocumentTextIcon
                className="w-4 h-4"
                aria-hidden="true"
              />
            </CtaLink>
            {/* The second CTA used to be Coding Activity, the most
                engineers-only page on the site. Email works for everyone. */}
            <CtaLink
              cta="contact"
              location="hero"
              href="mailto:hi@brignano.io"
              data-snow
              data-throw
              className="btn btn-lg btn-secondary md:flex-shrink-0 max-sm:h-11 max-sm:min-h-11 max-sm:py-0 max-sm:px-3.5 max-sm:gap-1.5 max-sm:text-[0.9375rem]"
            >
              Get in touch
              <EnvelopeIcon className="w-4 h-4" aria-hidden="true" />
            </CtaLink>
            <Snowman />
          </div>

          <ProjectDeck>
            <RoadMapLines />
          </ProjectDeck>
        </section>

        {/* The homepage is four parts: who (hero), work, the mountain, and a
            sign-off.
            It used to be nine, and said "4,000+" six times. Anything deeper
            has a page of its own: the full role on /resume, the stories on
            /notes, the commit feed and contribution graph on /coding, every
            project on /projects. Before adding a section here, check it says
            something the others don't. ADR-0002, ADR-0021. */}

        <div className="max-w-7xl mx-auto md:px-16 px-6">
        {/* Work: a few stories to read, day job and his own (lib/proud.ts,
            ADR-0021). Every row opens on /notes. The cards above show the
            projects, so no row here opens a product. */}
        <section
          id="work"
          data-snow
          className="py-10 md:py-16 border-t border-line"
          data-aos="fade-up"
          data-aos-duration={800}
        >
          <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1 mb-5 md:mb-8">
            <h2 className="font-sans text-[min(1.625rem,6.9vw)]! md:text-4xl! whitespace-nowrap">
              Work I&apos;m proud of
            </h2>
            <Link
              href={NOTES_PATH}
              className="text-sm text-interactive-ink hover:underline"
            >
              All {notes.length} {NOTES_LABEL.toLowerCase()} →
            </Link>
          </div>
          <ul data-snow className="border-t border-line-strong">
            {stories.map((story) => (
              <li key={story.slug} className="border-b border-line">
                <Link
                  href={story.href}
                  className="group grid gap-1 py-4 md:py-6 md:grid-cols-[12rem_minmax(0,1fr)_auto] md:gap-x-8 md:items-baseline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-interactive-ink rounded-sm"
                >
                  <span className="font-mono text-xs text-slate">
                    {story.kicker}
                  </span>
                  <span>
                    <span className="block text-lg md:text-2xl font-semibold tracking-tight leading-snug text-ink text-balance group-hover:underline underline-offset-4 decoration-1">
                      {story.headline}
                    </span>
                    <span className="block mt-1 text-sm text-ink-soft leading-relaxed">
                      {story.line}
                    </span>
                  </span>
                  <span className="text-sm text-interactive-ink md:text-right whitespace-nowrap">
                    {story.minutes} min read →
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
        </div>

        <Mountain />

        {/* Sign-off: the personal side lives here now, one photo and a few
            words in Anthony's voice, rather than a grid of tiles. The photo
            is his pick (Nov 2026). Captions and copy state only what he gave. */}
        <section
          id="contact"
          data-snow
          className="max-w-7xl mx-auto md:px-16 px-6 py-12 md:py-20 grid md:grid-cols-2 gap-8 md:gap-14 items-center"
          data-aos="fade-up"
          data-aos-duration={800}
        >
          <div data-snow className="relative aspect-[4/5] md:aspect-[3/4] max-h-[34rem] w-full overflow-hidden rounded-xl border border-line bg-card">
            <Image
              src="/life/exploring.jpg"
              alt="Anthony on a rock above a turquoise mountain lake, peaks behind"
              fill
              sizes="(min-width: 768px) 45vw, 100vw"
              className="object-cover"
              style={{ objectPosition: "50% 35%" }}
            />
          </div>
          <div>
            <h2 className="font-sans text-4xl md:text-5xl lg:text-6xl mb-5">
              Say hello.
            </h2>
            <p className="text-ink-soft mb-8 max-w-xl text-lg leading-relaxed">
              When I&apos;m not working I&apos;m usually outside: climbing,
              snowboarding through the trees, or hiking somewhere with a view,
              camera in hand. Want to talk platforms or AI, or got beta for a
              problem I keep falling off? I&apos;d love to hear from you.
            </p>
            <CtaLink
              cta="contact_bottom"
              location="bottom"
              href="mailto:hi@brignano.io"
              data-snow
              className="btn btn-lg btn-primary"
            >
              <EnvelopeIcon className="w-5 h-5" aria-hidden="true" />
              Get in touch
            </CtaLink>
            <p className="mt-4 text-sm text-slate">hi@brignano.io</p>
          </div>
        </section>
      </main>
    </>
  );
}
