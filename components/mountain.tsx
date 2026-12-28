"use client";

import { useEffect, useRef, useState } from "react";
import PauseButton from "@/components/pause-button";
import { useNearViewport } from "@/lib/use-near-viewport";

/**
 * Off the clock (ADR-0019): a full-width mountain with a snowboarder coming
 * down through the trees and a climber on the rock. It rises as you scroll to
 * it. Tap it to send the snowboarder back up. Drawn by lib/mountain.ts, loaded
 * only when it is about to be seen.
 */
export default function Mountain() {
  const [place, near] = useNearViewport<HTMLElement>("600px");
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<ReturnType<typeof import("@/lib/mountain").startMountain>>(undefined);
  const [paused, setPaused] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!near) return;
    let gone = false;
    import("@/lib/mountain").then(({ startMountain }) => {
      if (gone || !canvas.current) return;
      scene.current = startMountain(canvas.current);
      setReady(true);
    });
    return () => {
      gone = true;
      scene.current?.stop();
      scene.current = undefined;
    };
  }, [near]);
  // Also once it is drawn, so a pause made before then still counts.
  useEffect(() => scene.current?.setPaused(paused), [paused, ready]);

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
        onClick={() => scene.current?.again()}
      />
    </section>
  );
}
