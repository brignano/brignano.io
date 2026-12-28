"use client";

import Link from "next/link";
import { useLayoutEffect, useRef, type ReactNode } from "react";
import PauseButton from "@/components/pause-button";
import { projects } from "@/lib/constants";
import { event } from "@/lib/gtag";
import { sideProjects, type SideProjectSlug } from "@/lib/side-projects";
import styles from "./deck.module.css";

export type SceneProps = { paused: boolean; onPause: (paused: boolean) => void };

/**
 * What every project card shares under its name: the picture, two lines that
 * answer what you just did, and the links. `step` is whatever changes when a
 * tap moves the scene on.
 */
export default function Frame({
  slug,
  step,
  head,
  line,
  link,
  href,
  label,
  pause,
  children,
}: {
  slug: SideProjectSlug;
  step: string | number;
  head: string;
  line: string;
  /** The link's words, if not "Open <project>". */
  link?: string;
  href?: string;
  /** What Analytics calls the link. */
  label?: string;
  /** Only for pictures that keep moving on their own. */
  pause?: SceneProps;
  children: ReactNode;
}) {
  const stage = useRef<HTMLDivElement>(null);
  const byKeyboard = useRef(false);
  const played = useRef(false);
  const project = sideProjects.find((p) => p.slug === slug)!;

  // The button just pressed is often gone in the next step. Someone on a
  // keyboard goes on to the next one instead of back to the top of the page.
  useLayoutEffect(() => {
    if (!byKeyboard.current) return;
    byKeyboard.current = false;
    if (document.activeElement !== document.body) return;
    const next = stage.current?.querySelector<HTMLElement>("[data-go]") ?? stage.current;
    next?.focus({ preventScroll: true });
  }, [step]);

  return (
    <>
      <div
        ref={stage}
        tabIndex={-1}
        className={styles.stage}
        onClick={(e) => {
          if (!(e.target as HTMLElement).closest("button")) return;
          byKeyboard.current = e.detail === 0;
          if (played.current) return;
          played.current = true;
          event("project_card_played", { project: slug });
        }}
      >
        {children}
        {pause && <PauseButton paused={pause.paused} onChange={pause.onPause} className="-left-3 -top-2" />}
      </div>
      <div className={styles.answer} aria-live="polite">
        <p className={styles.head}>{head}</p>
        <p className={styles.line}>{line}</p>
      </div>
      <div className={styles.foot}>
        <a
          href={href ?? project.url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() =>
            event("project_link_clicked", {
              project: slug,
              link: label ?? "open",
              location: "hero",
              transport_type: "beacon",
            })
          }
        >
          {link ?? `Open ${project.title}`} ↗
        </a>
        <Link href="/projects">All {projects.length} projects →</Link>
      </div>
    </>
  );
}
