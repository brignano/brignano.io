"use client";

import { useEffect, useState, type ReactNode } from "react";
import { event } from "@/lib/gtag";
import { MAP_VIEW, ROADS } from "@/lib/roads";
import { usePicture } from "@/lib/use-picture";
import styles from "./deck.module.css";
import Frame, { type SceneProps } from "./frame";
import { place } from "./place";

const load = () => import("@/lib/road-map").then((m) => m.startRoadMap);
const spot = ([x, y]: [number, number]) => place(x - MAP_VIEW.x, y - MAP_VIEW.y);

/**
 * Tap a road sign and that road stays lit, with its most overloaded stretch and
 * a link to it on the Traffic site. Tap it again to go back. The signs and words
 * are ordinary HTML, on top of `children`, the map itself (RoadMapLines); the
 * cars are drawn by lib/road-map.ts, loaded after the page.
 */
export default function Traffic({ children, ...pause }: SceneProps & { children: ReactNode }) {
  const [canvas, map] = usePicture(load, pause.paused);
  const [picked, setPicked] = useState<string | null>(null);
  const road = ROADS.find((r) => r.id === picked);

  // Also once the cars arrive, so a tap made before then still counts.
  useEffect(() => map?.pick(picked), [map, picked]);

  return (
    <Frame
      slug="traffic"
      step={picked ?? ""}
      head={road ? road.stretch : "Tap the road you get stuck on."}
      line={road ? road.fact : "My estimates. Connecticut first."}
      link={road && "See it"}
      href={road && `https://traffic.brignano.io/#${road.hash}`}
      label={road?.hash}
      pause={pause}
    >
      {children}
      <canvas ref={canvas} aria-hidden="true" className={styles.canvas} />
      {ROADS.map((r) => (
        <button
          key={r.id}
          type="button"
          data-road={r.id}
          aria-label={r.label}
          aria-pressed={r.id === picked}
          style={spot(r.sign)}
          className={styles.sign}
          onClick={() => {
            const next = r.id === picked ? null : r.id;
            setPicked(next);
            if (next) event("map_road_tapped", { road: next });
          }}
        >
          <span>{r.id}</span>
        </button>
      ))}
      {road && (
        // Near the top edge the label goes beside the stretch, not above it.
        <span className={styles.here} data-beside={road.worst[1] < 100 ? "" : undefined} style={spot(road.worst)}>
          Here
        </span>
      )}
    </Frame>
  );
}
