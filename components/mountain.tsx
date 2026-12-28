"use client";

import { useEffect, useState } from "react";
import PauseButton from "@/components/pause-button";
import { event } from "@/lib/gtag";
import { useNearViewport } from "@/lib/use-near-viewport";
import { usePicture } from "@/lib/use-picture";

const load = () => import("@/lib/mountain").then((m) => m.startMountain);

/**
 * Off the clock (ADR-0019): a full-width mountain with a snowboarder coming
 * down through the trees and a climber on the rock. It rises as you scroll to
 * it. Tap the snowboarder's side and they jump; tap the climber's and they slip
 * onto the rope. The page doesn't say so on purpose: it is there to be found
 * (ADR-0020). Drawn by lib/mountain.ts, loaded only when it is about to be seen.
 */
export default function Mountain() {
  const [place, near] = useNearViewport<HTMLElement>("600px");
  const [paused, setPaused] = useState(false);
  const [canvas, scene] = usePicture(load, paused, near);
  // Where the rock ends and the snow starts, so each side gets its own tap.
  const [edge, setEdge] = useState("50%");

  useEffect(() => {
    if (!scene || !canvas.current) return;
    const size = new ResizeObserver(() => requestAnimationFrame(() => setEdge(`${scene.edge() * 100}%`)));
    size.observe(canvas.current);
    return () => size.disconnect();
  }, [scene, canvas]);

  const tap = (who: "climber" | "snowboarder") => {
    if (who === "climber") scene?.slip();
    else scene?.jump();
    event("mountain_tapped", { who });
  };
  const side = "absolute bottom-0 top-30 cursor-default [-webkit-tap-highlight-color:transparent] motion-reduce:hidden focus-visible:-outline-offset-4";

  return (
    <section ref={place} aria-labelledby="off-the-clock" className="relative overflow-hidden border-t border-line">
      <div className="pointer-events-none absolute inset-x-0 top-9 z-10 mx-auto max-w-7xl px-6 md:top-14 md:px-16">
        <h2 id="off-the-clock" className="font-sans text-balance pr-10 text-2xl md:text-3xl">
          Off the clock, I&apos;m out here.
        </h2>
        <p className="mt-1 text-ink-soft md:text-lg">Climbing and snowboarding.</p>
        <PauseButton paused={paused} onChange={setPaused} className="pointer-events-auto -top-1.5 right-3 md:right-13" />
      </div>
      <canvas
        ref={canvas}
        role="img"
        aria-label="A snowboarder weaving down a mountain through the trees, and a climber on a desert rock face"
        className="block h-[31.25rem] w-full md:h-[37.5rem]"
      />
      <button type="button" aria-label="Make the climber slip" className={`${side} left-0`} style={{ width: edge }} onClick={() => tap("climber")} />
      <button type="button" aria-label="Make the snowboarder jump" className={`${side} right-0`} style={{ left: edge }} onClick={() => tap("snowboarder")} />
    </section>
  );
}
