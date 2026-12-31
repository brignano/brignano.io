"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import names from "@/lib/homelab-names.json";
import {
  arrivalOf,
  chapterDay,
  CHAPTERS,
  IN_THE_BOX,
  NAMED,
  ROOMS,
  TODAY,
  type Named,
  type RoomId,
} from "@/lib/homelab-chapters";
import type { HomelabScene, World } from "@/lib/homelab-scene";
import { event } from "@/lib/gtag";
import { applyTheme, resolveTheme } from "@/lib/theme";
import styles from "./homelab-timeline.module.css";

// The homelab's story as a timeline: the words, the controls and the order
// things happen in. The page opens on the box today; "Watch it grow" goes back
// to the start, and any room can be opened on the way (ADR-0023). The 3D model
// only shows what it is told, so everything here works from a keyboard and
// without the model. A still of the box stands in for it until the first sign
// of a visitor (a mouse move, a scroll, a tap, a key), so opening the page costs
// almost nothing (ADR-0012).

const LAST = CHAPTERS.length - 1;
/** Before the first chapter and after the last: the box today. */
const NOW = -1;

interface Place {
  at: number;
  /** The place before this one, to know when the story has been watched. */
  from: number;
  /** In a power cut: the power is back on. */
  restored: boolean;
  /** Arrived by dragging the slider, maybe on the way somewhere else. */
  passing: boolean;
  /** Inside this room. Leaving it goes back to the same place. */
  room?: RoomId;
}

const contents = (at: number) =>
  at === NOW ? { rooms: TODAY, drive: true } : IN_THE_BOX[at];

/** The box with everything in it running. */
const running = (at: number): World => {
  const { rooms, drive } = contents(at);
  return {
    shot: "whole",
    rooms,
    lit: rooms,
    labels: [],
    plugged: true,
    box: true,
    driveOn: true,
    night: false,
    drive,
    phone: "away",
    parcel: false,
  };
};
const OPENING: World = { ...running(NOW), shot: "today", labels: TODAY };

const longDay = (at: number) =>
  chapterDay(CHAPTERS[at], { month: "long", day: "numeric", year: "numeric" });

export default function HomelabTimeline() {
  const stageRef = useRef<HTMLDivElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const nameRefs = useRef({} as Record<Named, HTMLElement>);
  const sceneRef = useRef<HomelabScene | null>(null);
  /** A tap on the still, from the stage's corner, for the model to answer once
   *  it is here. Moving on drops it. */
  const tapRef = useRef<{ x: number; y: number } | null>(null);
  const darkRef = useRef(false);
  const [model, setModel] = useState<"waiting" | "ready" | "failed">("waiting");
  const [place, setPlace] = useState<Place>({
    at: NOW,
    from: NOW,
    restored: false,
    passing: false,
  });
  const { at, restored, room } = place;
  const now = at === NOW;
  const chapter = CHAPTERS[now ? 0 : at];
  const words = (restored && chapter.outage?.after) || chapter;
  const inside = contents(at).rooms;

  const go = (to: number, more: Partial<Place> = {}) => {
    tapRef.current = null;
    setPlace((was) => ({
      at: to,
      from: was.at,
      restored: false,
      passing: false,
      ...more,
    }));
  };
  const enter = (r?: RoomId) => {
    tapRef.current = null;
    setPlace((was) =>
      r && !contents(was.at).rooms.includes(r) ? was : { ...was, room: r }
    );
  };

  function next() {
    if (room) enter(inside[(inside.indexOf(room) + 1) % inside.length]);
    else if (!now && chapter.outage && !restored) go(at, { restored: true });
    else go(at === LAST ? NOW : at + 1);
  }
  function back() {
    if (room) enter();
    else go(restored ? at : at - 1);
  }
  // The pressed button is about to go away, which would drop keyboard focus.
  function keepFocus(e: MouseEvent) {
    if (e.detail === 0) nextRef.current?.focus({ preventScroll: true });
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
          const scene = createHomelabScene(stageRef.current, {
            first: OPENING,
            names: nameRefs.current,
            onPick: enter,
          });
          sceneRef.current = scene;
          setModel("ready");
          if (tapRef.current) {
            const { left, top } = stageRef.current.getBoundingClientRect();
            scene.tap(left + tapRef.current.x, top + tapRef.current.y);
          }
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

  // What happens in a place, in order. `model` is a dependency so a place
  // reached while the model loads still plays.
  useEffect(() => {
    const { at, restored, passing, room } = place;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const wait = (ms: number, f: () => void) => timers.push(setTimeout(f, ms));
    let world = running(at);
    const { rooms } = world;
    const show = (change: Partial<World> = {}) => {
      world = { ...world, ...change };
      sceneRef.current?.show(world);
    };
    const arrive = (r: RoomId) =>
      show({
        rooms: [...world.rooms, r],
        lit: [...world.lit, r],
        labels: [...world.labels, r],
      });

    if (room) {
      // Its light, screen or map comes on as you go in.
      blackout(false);
      show({ shot: room, lit: rooms.filter((r) => r !== room) });
      wait(550, () => show({ lit: rooms }));
    } else if (at === NOW) {
      blackout(false);
      show(OPENING);
    } else {
      const c = CHAPTERS[at];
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
            shot: "dark",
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
        const add = c.add ?? [],
          gone = c.remove?.[0];
        if (gone) {
          // Seen at work, then switched off, then lifted out.
          const before = [...rooms, gone];
          show({ shot: gone, rooms: before, lit: before, labels: [gone] });
          wait(1700, () => show({ lit: rooms }));
          wait(2700, () => show({ rooms, labels: [] }));
        } else if (c.show === "phone") {
          show({ shot: "phone", phone: "blank" });
          wait(1100, () => show({ phone: "message" }));
        } else if (c.show === "parcel") {
          // The change lands, then each room is checked in turn.
          show();
          wait(500, () => show({ parcel: true }));
          rooms.forEach((r, i) =>
            wait(3000 + i * 450, () =>
              show({ lit: rooms.filter((o) => o !== r), labels: [r] })
            )
          );
          wait(3000 + rooms.length * 450, () =>
            show({ lit: rooms, labels: [] })
          );
        } else {
          // Go in close, let the rooms move in one at a time, and step back out
          // if something arrived beside the box too.
          const before = rooms.filter((r) => !add.includes(r));
          const withDrive = c.show === "drive";
          show({
            shot: c.focus ?? "whole",
            rooms: before,
            lit: before,
            drive: world.drive && !withDrive,
          });
          add.forEach((r, i) => wait(900 + i * 600, () => arrive(r)));
          if (withDrive)
            wait(3300, () =>
              show({ shot: "whole", drive: true, labels: [...add, "drive"] })
            );
        }
      }
      // A chapter counts once someone stays on it.
      if (!restored)
        wait(1000, () => event("homelab_chapter", { chapter: c.date }));
    }
    return () => timers.forEach(clearTimeout);
  }, [place, model]);

  useEffect(() => {
    if (room) event("homelab_room", { room });
  }, [room]);

  return (
    <div className={styles.layout}>
      <h1 className={styles.heading}>How my homelab grew</h1>
      <div
        ref={stageRef}
        className={styles.stage}
        data-stage
        data-failed={model === "failed" || undefined}
        onClick={(e) => {
          if (model !== "waiting" || e.target instanceof HTMLButtonElement)
            return;
          const { left, top } = e.currentTarget.getBoundingClientRect();
          tapRef.current = { x: e.clientX - left, y: e.clientY - top };
        }}
      >
        {model === "waiting" && <div className={styles.still} />}
        {model === "failed" && (
          <p>
            The 3D model can’t run in this browser. The timeline still works.
          </p>
        )}
        {NAMED.map((r) => {
          const props = {
            ref: (e: HTMLElement | null) => {
              if (e) nameRefs.current[r] = e;
            },
            "data-name": r,
            // The scene turns names on and off from here.
            "data-on": r !== "drive" && TODAY.includes(r) ? "" : undefined,
            style: names[r as keyof typeof names] as React.CSSProperties,
          };
          return r === "drive" ? (
            <span key={r} aria-hidden="true" {...props}>
              The drive
            </span>
          ) : (
            <button
              key={r}
              type="button"
              onClick={(e) => {
                enter(r);
                keepFocus(e);
              }}
              {...props}
            >
              {ROOMS[r].name}
            </button>
          );
        })}
      </div>
      {/* The buttons keep their places in the row, so pressing one keeps
          keyboard focus. */}
      <div className={`${styles.time} ${styles.steps}`}>
        {(room || !now) && (
          <button
            key="back"
            type="button"
            className="btn btn-secondary min-h-11"
            onClick={(e) => {
              back();
              if (room ? now : at === 0) keepFocus(e);
            }}
          >
            {room ? "Whole box" : "Back"}
          </button>
        )}
        {!room && !now && (
          <input
            key="time"
            type="range"
            min={0}
            max={LAST}
            step={1}
            value={at}
            aria-label="Move through time"
            aria-valuetext={`${longDay(at)}: ${chapter.title}`}
            style={{ "--at": `${(at / LAST) * 100}%` } as React.CSSProperties}
            onChange={(e) => go(Number(e.target.value), { passing: true })}
          />
        )}
        <button
          key="next"
          ref={nextRef}
          type="button"
          className="btn btn-primary min-h-11"
          onClick={next}
        >
          {room
            ? "Next room"
            : now
              ? place.from === LAST
                ? "Watch it again"
                : "Watch it grow"
              : chapter.outage && !restored
                ? chapter.outage.button
                : at === LAST
                  ? "Today"
                  : "Next"}
        </button>
      </div>
      <div className={styles.words} aria-live="polite">
        {room ? (
          <>
            <p className="eyebrow">Moved in {longDay(arrivalOf(room))}</p>
            <h2>{ROOMS[room].name}</h2>
            <p>{ROOMS[room].about}</p>
          </>
        ) : now ? (
          <>
            <p className="eyebrow">Today</p>
            <h2>A small computer at home with six jobs</h2>
            <p>
              It runs my movies, photos and other projects all day. In June it
              was an empty box.
            </p>
            {model !== "failed" && <p>Tap a room to look inside.</p>}
          </>
        ) : (
          <>
            <p className="eyebrow">
              <time dateTime={chapter.date}>{longDay(at)}</time> · {at + 1} of{" "}
              {CHAPTERS.length}
            </p>
            <h2>{words.title}</h2>
            <p>{words.text}</p>
            {words.call && (
              <p className={styles.call}>
                <strong>My call:</strong> {words.call}
              </p>
            )}
          </>
        )}
      </div>
      {model === "failed" && (
        <section aria-labelledby="today" className={styles.today}>
          <h2 id="today">In the box today</h2>
          <dl>
            {TODAY.map((r) => (
              <div key={r}>
                <dt>{ROOMS[r].name}</dt>
                <dd>{ROOMS[r].about}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}
    </div>
  );
}
