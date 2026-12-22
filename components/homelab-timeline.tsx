"use client";

import { useEffect, useRef, useState } from "react";
import {
  arrivalOf,
  chapterDay,
  CHAPTERS,
  IN_THE_BOX,
  ROOMS,
  TODAY,
  type RoomId,
} from "@/lib/homelab-chapters";
import type { HomelabScene, World } from "@/lib/homelab-scene";
import { event } from "@/lib/gtag";
import { applyTheme, resolveTheme } from "@/lib/theme";
import styles from "./homelab-timeline.module.css";

// The homelab's story as a timeline: the words, the slider and the order things
// happen in. The 3D model only shows what it is told, so everything here works
// from a keyboard and without the model. A still of the empty box stands in for
// it until the first sign of a visitor (a mouse move, a scroll, a tap, a key),
// so opening the page costs almost nothing (ADR-0012).

const LAST = CHAPTERS.length - 1;

interface Place {
  at: number;
  /** The chapter before this one, to tell a step forward from a jump. */
  from: number;
  /** In a power cut: the power is back on. */
  restored: boolean;
  /** Arrived by dragging the slider, maybe on the way somewhere else. */
  passing: boolean;
}

const list = (rooms: RoomId[]) =>
  rooms
    .map((r, i) =>
      i && r !== "ai" ? ROOMS[r].name.toLowerCase() : ROOMS[r].name
    )
    .join(", ");

export default function HomelabTimeline() {
  const topRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const sliderRef = useRef<HTMLInputElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const sceneRef = useRef<HomelabScene | null>(null);
  const darkRef = useRef(false);
  const [model, setModel] = useState<"waiting" | "ready" | "failed">("waiting");
  const [place, setPlace] = useState<Place>({
    at: 0,
    from: -1,
    restored: false,
    passing: false,
  });
  const { at, restored } = place;
  const chapter = CHAPTERS[at];
  const words = (restored && chapter.outage?.after) || chapter;

  const go = (to: number, more: Partial<Place> = {}) =>
    setPlace((was) => ({
      at: to,
      from: was.at,
      restored: false,
      passing: false,
      ...more,
    }));

  function next() {
    if (chapter.outage && !restored) go(at, { restored: true });
    else go(at === LAST ? 0 : at + 1);
  }
  function back() {
    if (restored) return go(at);
    go(at - 1);
    // The button is about to be disabled, which would drop keyboard focus.
    if (at === 1) nextRef.current?.focus();
  }

  // The page goes dark with the box, then back to the visitor's own theme.
  function blackout(dark: boolean) {
    if (dark === darkRef.current) return;
    darkRef.current = dark;
    applyTheme(dark || resolveTheme());
  }
  useEffect(() => () => blackout(false), []);

  useEffect(() => {
    let left = false;
    const signs = [
      "pointermove",
      "pointerdown",
      "keydown",
      "click",
      "scroll",
    ] as const;
    const stopWaiting = () =>
      signs.forEach((s) => window.removeEventListener(s, load));
    function load() {
      stopWaiting();
      import("@/lib/homelab-scene")
        .then(({ createHomelabScene }) => {
          if (left || !stageRef.current) return;
          sceneRef.current = createHomelabScene(stageRef.current, {
            onPick: (r) => go(arrivalOf(r)),
          });
          setModel("ready");
        })
        .catch(() => {
          if (!left) setModel("failed");
        });
    }
    signs.forEach((s) => window.addEventListener(s, load, { passive: true }));
    return () => {
      left = true;
      stopWaiting();
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, []);

  // What happens in a chapter, in order. `model` is a dependency so a chapter
  // reached while the model loads still plays.
  useEffect(() => {
    const { at, from, restored, passing } = place;
    const c = CHAPTERS[at],
      { rooms, drive } = IN_THE_BOX[at];
    const timers: ReturnType<typeof setTimeout>[] = [];
    const wait = (ms: number, f: () => void) => timers.push(setTimeout(f, ms));
    let world: World = {
      shot: c.focus ?? (c.show === "phone" ? "phone" : "start"),
      rooms,
      lit: rooms,
      labels: c.add ?? [],
      plugged: true,
      box: true,
      driveOn: true,
      night: false,
      drive,
      phone: "away",
      parcel: false,
    };
    const show = (change: Partial<World> = {}) => {
      world = { ...world, ...change };
      sceneRef.current?.show(world);
    };

    if (c.outage && restored) {
      const { dark } = c.outage;
      blackout(true);
      show({ lit: [], box: false, driveOn: false, night: true });
      wait(600, () => show({ box: true }));
      rooms
        .filter((r) => !dark.includes(r))
        .forEach((r, i) =>
          wait(1100 + i * 400, () => show({ lit: [...world.lit, r] }))
        );
      wait(2800, () => show({ labels: dark }));
      wait(3600, () => show({ driveOn: true, labels: [...dark, "drive"] }));
    } else if (c.outage) {
      const cut = () => {
        blackout(true);
        show({
          shot: "phone",
          lit: [],
          plugged: false,
          box: false,
          driveOn: false,
          night: true,
          phone: "blank",
        });
        wait(1500, () => show({ phone: "message" }));
      };
      // Dragging past the power cut shouldn't flash the page.
      if (passing) {
        blackout(false);
        show();
        wait(450, cut);
      } else cut();
    } else {
      blackout(false);
      // Stepping into a chapter, its rooms move in one at a time.
      const arriving = at === from + 1 || at === 0 ? (c.add ?? []) : [];
      const before = rooms.filter((r) => !arriving.includes(r));
      show({
        rooms: before,
        lit: before,
        phone: c.show === "phone" ? "blank" : "away",
      });
      arriving.forEach((r, i) =>
        wait(500 + i * 500, () =>
          show({ rooms: [...world.rooms, r], lit: [...world.lit, r] })
        )
      );
      if (c.show === "phone") wait(900, () => show({ phone: "message" }));
      if (c.show === "parcel") wait(500, () => show({ parcel: true }));
    }
    // A chapter counts once someone stays on it.
    if (at > 0 && !restored)
      wait(1000, () => event("homelab_chapter", { chapter: c.date }));
    return () => timers.forEach(clearTimeout);
  }, [place, model]);

  return (
    <>
      <div ref={topRef} className={styles.layout}>
        <h1 className={styles.heading}>How my homelab grew</h1>
        <div
          ref={stageRef}
          className={styles.stage}
          data-stage
          data-failed={model === "failed" || undefined}
        >
          {model === "waiting" && <div className={styles.still} />}
          {model === "failed" && (
            <p>
              The 3D model can’t run in this browser. The timeline still works.
            </p>
          )}
        </div>
        <div className={styles.time}>
          <input
            ref={sliderRef}
            type="range"
            min={0}
            max={LAST}
            step={1}
            value={at}
            aria-label="Move through time"
            aria-valuetext={`${chapterDay(chapter, { month: "long", day: "numeric" })}: ${chapter.title}`}
            style={{ "--at": `${(at / LAST) * 100}%` } as React.CSSProperties}
            onChange={(e) => go(Number(e.target.value), { passing: true })}
          />
          <div className={styles.steps}>
            <button
              type="button"
              className="btn btn-secondary min-h-11"
              disabled={at === 0}
              onClick={back}
            >
              Back
            </button>
            <span className="num">
              {at + 1} of {CHAPTERS.length}
            </span>
            {/* One button for every step, so pressing it keeps keyboard focus. */}
            <button
              ref={nextRef}
              type="button"
              className="btn btn-primary min-h-11"
              onClick={next}
            >
              {chapter.outage && !restored
                ? chapter.outage.button
                : at === LAST
                  ? "Start again"
                  : "Next"}
            </button>
          </div>
        </div>
        <div className={styles.words} aria-live="polite">
          <p className="eyebrow">
            <time dateTime={chapter.date}>
              {chapterDay(chapter, {
                month: "long",
                day: "numeric",
                year: "numeric",
              })}
            </time>
          </p>
          <h2>{words.title}</h2>
          <p>{words.text}</p>
          {words.call && (
            <p className={styles.call}>
              <strong>My call:</strong> {words.call}
            </p>
          )}
          <p className={styles.now}>
            In the box: {list(IN_THE_BOX[at].rooms)}.
          </p>
        </div>
      </div>
      <section aria-labelledby="today" className={styles.today}>
        <h2 id="today">In the box today</h2>
        <dl>
          {TODAY.map((r) => {
            const month = chapterDay(CHAPTERS[arrivalOf(r)], { month: "long" });
            return (
              <div key={r}>
                <dt>
                  {ROOMS[r].name}
                  <button
                    type="button"
                    className="btn btn-ghost min-h-11"
                    aria-label={`Since ${month}. Go to when ${ROOMS[r].name.toLowerCase()} moved in`}
                    onClick={() => {
                      go(arrivalOf(r));
                      sliderRef.current?.focus({ preventScroll: true });
                      topRef.current?.scrollIntoView({
                        behavior: matchMedia("(prefers-reduced-motion: reduce)")
                          .matches
                          ? "auto"
                          : "smooth",
                      });
                    }}
                  >
                    Since {month}
                  </button>
                </dt>
                <dd>{ROOMS[r].about}</dd>
              </div>
            );
          })}
        </dl>
      </section>
    </>
  );
}
