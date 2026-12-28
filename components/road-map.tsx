"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import PauseButton from "@/components/pause-button";
import { event } from "@/lib/gtag";
import { MAP_VIEW, ROADS } from "@/lib/roads";

const spot = ([x, y]: [number, number]) => ({
  left: `${((x - MAP_VIEW.x) / MAP_VIEW.w) * 100}%`,
  top: `${((y - MAP_VIEW.y) / MAP_VIEW.h) * 100}%`,
});

/**
 * The traffic map in the home page's first screen (ADR-0019). Tap a road sign
 * and that road stays lit, with its most overloaded stretch and a link to it on
 * the Traffic site. Tap it again to go back. The signs and words are ordinary
 * HTML, on top of `children`, the map itself (RoadMapLines); the cars are drawn
 * by lib/road-map.ts, loaded after the page.
 */
export default function RoadMap({ children }: { children: ReactNode }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const map = useRef<ReturnType<typeof import("@/lib/road-map").startRoadMap>>(undefined);
  const [picked, setPicked] = useState<string | null>(null);
  const [paused, setPaused] = useState(false);
  const [ready, setReady] = useState(false);
  const road = ROADS.find((r) => r.id === picked);

  useEffect(() => {
    let gone = false;
    import("@/lib/road-map").then(({ startRoadMap }) => {
      if (gone || !canvas.current) return;
      map.current = startRoadMap(canvas.current);
      setReady(true);
    });
    return () => {
      gone = true;
      map.current?.stop();
      map.current = undefined;
    };
  }, []);
  // Also once the cars arrive, so a tap made before then still counts.
  useEffect(() => map.current?.pick(picked), [picked, ready]);
  useEffect(() => map.current?.setPaused(paused), [paused, ready]);

  return (
    <section aria-label="Connecticut traffic map" className="hero-map">
      <div className="road-map" style={{ aspectRatio: `${MAP_VIEW.w} / ${MAP_VIEW.h}` }}>
        {children}
        <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 h-full w-full" />
        {ROADS.map((r) => (
          <button
            key={r.id}
            type="button"
            aria-label={r.label}
            aria-pressed={r.id === picked}
            style={spot(r.sign)}
            className="road-sign"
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
          <span className="road-here" data-beside={road.worst[1] < 100 ? "" : undefined} style={spot(road.worst)}>
            Here
          </span>
        )}
        {/* Over open water, bottom right. */}
        <p className="pointer-events-none absolute -bottom-0.5 right-0 text-[0.6875rem] leading-none text-slate">My estimates. Connecticut first.</p>
      </div>
      <PauseButton paused={paused} onChange={setPaused} className="-left-3 top-0" />
      <div className="mt-2 grid grid-cols-[1fr_auto] items-center gap-x-3 lg:mt-3">
        <div aria-live="polite" className="contents">
          <p className="col-span-2 text-[min(1.25rem,5.1vw)] font-bold leading-tight tracking-tight text-ink lg:text-[1.375rem]">
            {road ? road.stretch : "I also map why traffic is so bad."}
          </p>
          <p className="text-[min(0.875rem,3.6vw)] leading-snug text-ink-soft lg:text-base">
            {road ? road.fact : "Tap the road you get stuck on."}
          </p>
        </div>
        <a
          href={`https://traffic.brignano.io/${road ? `#${road.hash}` : ""}`}
          target="_blank"
          rel="noopener noreferrer"
          className="-my-3 whitespace-nowrap py-3 text-[0.9375rem] text-interactive-ink hover:underline"
          onClick={() =>
            event("project_link_clicked", {
              project: "traffic",
              link: road ? road.hash : "full map",
              location: "hero",
              transport_type: "beacon",
            })
          }
        >
          {road ? "See it ↗" : "Full map ↗"}
        </a>
      </div>
    </section>
  );
}
