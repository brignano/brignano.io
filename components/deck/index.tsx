"use client";

import { ChevronLeftIcon, ChevronRightIcon } from "@heroicons/react/24/outline";
import { useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { event } from "@/lib/gtag";
import { sideProjects } from "@/lib/side-projects";
import styles from "./deck.module.css";
import Traffic from "./traffic";

const loadRest = () => import("./rest").then((m) => m.default);
type Rest = Awaited<ReturnType<typeof loadRest>>;
const COUNT = sideProjects.length;

/**
 * The home page's first screen beside the headline (ADR-0020): one card that
 * turns from project to project, each with something small to do. It never turns
 * on its own. `children` is Traffic's map, drawn on the server.
 */
export default function ProjectDeck({ children }: { children: ReactNode }) {
  const card = useRef<HTMLDivElement>(null);
  const turning = useRef(false);
  const touch = useRef<[number, number] | null>(null);
  const [at, setAt] = useState(0);
  const [turned, setTurned] = useState(false);
  const [paused, setPaused] = useState(false);
  const [rest, setRest] = useState<Rest | null>(null);
  const { slug, title, what } = sideProjects[at];
  const Scene = slug === "traffic" ? null : rest?.[slug];
  const next = sideProjects[(at + 1) % COUNT];
  const back = sideProjects[(at + COUNT - 1) % COUNT];

  async function flip(by: 1 | -1) {
    const el = card.current;
    if (!el || turning.current) return;
    turning.current = true;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const turn = (from: number, to: number, duration: number, easing: string) =>
      calm
        ? undefined
        : el.animate([{ transform: `rotateY(${from}deg)` }, { transform: `rotateY(${to}deg)` }], { duration, easing, fill: "forwards" }).finished;
    try {
      // Edge on, the card is invisible: that is when it changes.
      const [scenes] = await Promise.all([loadRest(), turn(0, -90 * by, 190, "cubic-bezier(.5,0,.9,.5)")]);
      const to = by > 0 ? next : back;
      flushSync(() => {
        setRest(scenes);
        setAt(sideProjects.indexOf(to));
        setTurned(true);
      });
      event("project_card_turned", { project: to.slug });
      await turn(90 * by, 0, 330, "cubic-bezier(.15,.7,.25,1)");
    } catch {
      // The other cards didn't load (no connection): this one stays.
    } finally {
      el.getAnimations().forEach((a) => a.cancel());
      turning.current = false;
    }
  }

  return (
    <section
      aria-labelledby="side-projects"
      className="hero-map"
      data-project={slug}
      // Fetch the other cards as soon as someone shows interest.
      onPointerEnter={() => void loadRest().catch(() => {})}
      onFocus={() => void loadRest().catch(() => {})}
    >
      <div className={styles.bar}>
        <h2 id="side-projects">What I build on the side</h2>
        <div className={styles.turn}>
          <button type="button" aria-label={`Back to ${back.title}`} onClick={() => flip(-1)}>
            <ChevronLeftIcon aria-hidden="true" />
          </button>
          <span>{at + 1} of {COUNT}</span>
          <button type="button" aria-label={`Next project: ${next.title}`} onClick={() => flip(1)}>
            <ChevronRightIcon aria-hidden="true" />
          </button>
        </div>
      </div>
      <p role="status" className="sr-only">{turned && `${title}. ${what}`}</p>
      <div className={styles.pile}>
        <div
          ref={card}
          className={styles.card}
          onTouchStart={(e) => (touch.current = [e.touches[0].clientX, e.touches[0].clientY])}
          onTouchEnd={(e) => {
            if (!touch.current) return;
            const [x, y] = [e.changedTouches[0].clientX - touch.current[0], e.changedTouches[0].clientY - touch.current[1]];
            touch.current = null;
            if (Math.abs(x) > 45 && Math.abs(x) > Math.abs(y) * 1.6) flip(x < 0 ? 1 : -1);
          }}
        >
          <h3>{title}</h3>
          <p className={styles.what}>{what}</p>
          {Scene ? (
            <Scene key={slug} paused={paused} onPause={setPaused} />
          ) : (
            <Traffic paused={paused} onPause={setPaused}>{children}</Traffic>
          )}
        </div>
      </div>
    </section>
  );
}
