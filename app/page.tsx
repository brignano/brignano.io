"use client";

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
import { proudOf } from "@/lib/proud";
import { event } from "@/lib/gtag";
import CaretText from "@/components/caret-text";
import Mountain from "@/components/mountain";
import ProjectDeck from "@/components/deck";
import RoadMapLines from "@/components/deck/road-map-lines";

const HOME_BREADCRUMBS = [
  {
    name: "Home",
    url: "https://brignano.io",
  },
];

export default function Home() {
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
                className="w-15 h-15 lg:w-19 lg:h-19 rounded-full object-cover border border-line"
              />
              <div>
                <p className="text-lg lg:text-[1.375rem] leading-snug font-bold tracking-tight text-ink">
                  Hi, I&apos;m {SITE_NAME}.
                </p>
                <p className="text-[min(0.875rem,3.3vw)] text-slate">{SITE_ROLE}</p>
              </div>
            </div>
            <h1 className="font-sans text-[min(2.125rem,8.7vw)] sm:text-5xl lg:text-[2.625rem] xl:text-[3.25rem] leading-[1.05]">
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
                  <dd className="text-xl lg:text-[1.75rem] lg:leading-tight font-bold tracking-tight text-ink">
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
            <Link
              href="/resume"
              data-snow
              className="btn btn-lg btn-primary md:flex-shrink-0 max-sm:h-11 max-sm:min-h-11 max-sm:py-0 max-sm:px-3.5 max-sm:gap-1.5 max-sm:text-[0.9375rem]"
              onClick={() => {
                event("cta_clicked", {
                  cta: "resume",
                  location: "hero",
                  transport_type: "beacon",
                });
              }}
            >
              Resume
              <DocumentTextIcon
                className="w-4 h-4"
                aria-hidden="true"
              />
            </Link>
            {/* The second CTA used to be Coding Activity, the most
                engineers-only page on the site. Email works for everyone. */}
            <a
              href="mailto:hi@brignano.io"
              data-snow
              className="btn btn-lg btn-secondary md:flex-shrink-0 max-sm:h-11 max-sm:min-h-11 max-sm:py-0 max-sm:px-3.5 max-sm:gap-1.5 max-sm:text-[0.9375rem]"
              onClick={() => {
                event("cta_clicked", {
                  cta: "contact",
                  location: "hero",
                  transport_type: "beacon",
                });
              }}
            >
              Get in touch
              <EnvelopeIcon className="w-4 h-4" aria-hidden="true" />
            </a>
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
            something the others don't. ADR-0002, ADR-0011. */}

        <div className="max-w-7xl mx-auto md:px-16 px-6">
        {/* Work: one short list of what Anthony is proud of, day job and his
            own projects mixed in one order (lib/proud.ts, ADR-0011). Area, a
            headline that reads on its own, one plain line, and where it goes. */}
        <section
          id="work"
          data-snow
          className="py-10 md:py-16 border-t border-line"
          data-aos="fade-up"
          data-aos-duration={800}
        >
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 mb-6 md:mb-8">
            <h2 className="font-sans text-2xl md:text-4xl">
              Work I&apos;m proud of
            </h2>
            <Link
              href="/notes"
              className="text-sm text-interactive-ink hover:underline"
            >
              All notes →
            </Link>
          </div>
          <ul data-snow className="border-t border-line-strong">
            {proudOf.map((item) => {
              const body = (
                <>
                  <span className="font-mono text-xs text-slate">
                    {item.kicker}
                  </span>
                  <span>
                    <span className="block text-lg md:text-2xl font-semibold tracking-tight leading-snug text-ink text-balance group-hover:underline underline-offset-4 decoration-1">
                      {item.headline}
                    </span>
                    <span className="block mt-1 text-sm text-ink-soft leading-relaxed">
                      {item.line}
                    </span>
                  </span>
                  <span className="text-sm text-interactive-ink md:text-right whitespace-nowrap">
                    {item.label}
                  </span>
                </>
              );
              const cls =
                "group grid gap-1 py-4 md:py-6 md:grid-cols-[12rem_minmax(0,1fr)_auto] md:gap-x-8 md:items-baseline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-interactive-ink rounded-sm";
              return (
                <li key={item.slug} className="border-b border-line">
                  {item.external ? (
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={cls}
                      onClick={() => {
                        event("project_link_clicked", {
                          project: item.slug,
                          link: item.label,
                          location: "home",
                          transport_type: "beacon",
                        });
                      }}
                    >
                      {body}
                    </a>
                  ) : (
                    <Link href={item.href} className={cls}>
                      {body}
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
          <p className="mt-6 text-ink-soft">
            More stories in{" "}
            <Link href="/notes" className="underline text-interactive-ink">
              Notes
            </Link>
            , and everything I build in{" "}
            <Link href="/projects" className="underline text-interactive-ink">
              Projects
            </Link>
            .
          </p>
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
            <a
              href="mailto:hi@brignano.io"
              data-snow
              className="btn btn-lg btn-primary"
              onClick={() => {
                event("cta_clicked", {
                  cta: "contact_bottom",
                  location: "bottom",
                  transport_type: "beacon",
                });
              }}
            >
              <EnvelopeIcon className="w-5 h-5" aria-hidden="true" />
              Get in touch
            </a>
            <p className="mt-4 text-sm text-slate">hi@brignano.io</p>
          </div>
        </section>
      </main>
    </>
  );
}
