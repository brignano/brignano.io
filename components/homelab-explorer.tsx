"use client";

import { useEffect, useRef, useState } from "react";
import {
  BOX,
  OPEN_BOX,
  ROOM_IDS,
  ROOMS,
  type HomelabView,
  type RoomId,
} from "@/lib/homelab-rooms";
import type { HomelabScene } from "@/lib/homelab-scene";
import { event } from "@/lib/gtag";
import styles from "./homelab-explorer.module.css";

// The words and buttons around the 3D homelab. Everything the model does can
// be done from here with a keyboard, and all of it still works when the model
// can't run. A still stands in for the model until the first sign of a visitor
// (a scroll, a tap, a key), so opening the page costs almost nothing (ADR-0012).

const allOff = () =>
  Object.fromEntries(ROOM_IDS.map((r) => [r, false])) as Record<
    RoomId,
    boolean
  >;

export default function HomelabExplorer() {
  const stageRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<HomelabScene | null>(null);
  const [view, setView] = useState<HomelabView>("closed");
  const [on, setOn] = useState(allOff);
  const [model, setModel] = useState<"waiting" | "ready" | "failed">("waiting");
  const room = view === "closed" || view === "all" ? null : view;

  function go(next: HomelabView) {
    setView(next);
    if (next !== "closed" && next !== view) {
      event("homelab_opened", { room: next });
    }
  }
  function toggle(r: RoomId) {
    setOn((was) => ({ ...was, [r]: !was[r] }));
  }

  // A tap on the model: the shut box opens, a room comes closer, and tapping
  // the room you are in does its thing.
  function pick(r: RoomId | null) {
    if (!r) go("all");
    else if (r === view) toggle(r);
    else go(r);
  }
  const pickRef = useRef(pick);
  useEffect(() => {
    pickRef.current = pick;
  });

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
            onPick: (r) => pickRef.current(r),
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

  // `model` is a dependency so a room picked while it loads is honoured.
  useEffect(() => {
    sceneRef.current?.go(view);
  }, [view, model]);
  useEffect(() => {
    for (const r of ROOM_IDS) sceneRef.current?.set(r, on[r]);
  }, [on, model]);

  const words = room ? ROOMS[room] : view === "all" ? OPEN_BOX : BOX;

  return (
    <div className={styles.layout}>
      <div>
        <div ref={stageRef} className={styles.stage} data-stage>
          {model !== "ready" && (
            <div
              className={styles.still}
              onClick={() => view === "closed" && go("all")}
            >
              {model === "failed" ? (
                <p>
                  The 3D model can’t run in this browser. You can still read
                  about each room.
                </p>
              ) : (
                view !== "closed" && <p>Loading the 3D model</p>
              )}
            </div>
          )}
        </div>
        <ul className={styles.rooms} aria-label="Rooms">
          {ROOM_IDS.map((r) => (
            <li key={r}>
              <button
                type="button"
                aria-current={r === view ? "true" : undefined}
                onClick={() => go(r)}
              >
                {ROOMS[r].name}
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className={styles.panel}>
        <div className={styles.words} aria-live="polite">
          <h2 className="mb-2">{words.title}</h2>
          <p className="mb-2">{words.text}</p>
          <p className="text-sm">
            {room && ROOMS[room].uses}
            {view === "closed" && (
              <>
                <span className="num">8</span> cores,{" "}
                <span className="num">16</span>&nbsp;GB of memory
              </>
            )}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {room ? (
            <>
              <button
                type="button"
                className="btn btn-primary min-h-11"
                onClick={() => toggle(room)}
              >
                {ROOMS[room].actions[on[room] ? 1 : 0]}
              </button>
              <button
                type="button"
                className="btn btn-ghost min-h-11"
                onClick={() => go("all")}
              >
                See all rooms
              </button>
            </>
          ) : (
            <button
              type="button"
              className={`btn ${view === "all" ? "btn-secondary" : "btn-primary"} min-h-11`}
              onClick={() => go(view === "all" ? "closed" : "all")}
            >
              {view === "all" ? "Close the lid" : "Look inside"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
