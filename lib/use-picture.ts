"use client";

import { useEffect, useRef, useState } from "react";
import type { Picture } from "@/lib/picture";

/**
 * Puts one of the drawn pictures (lib/picture.ts) on a canvas once its code has
 * loaded, and stops it when the component leaves. `load` has to be the same
 * function every render. The picture is null until it is drawn; a pause asked
 * for before then still counts.
 */
export function usePicture<T extends Picture>(
  load: () => Promise<(canvas: HTMLCanvasElement) => T>,
  paused: boolean,
  when = true
) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [picture, setPicture] = useState<T | null>(null);

  useEffect(() => {
    if (!when) return;
    let gone = false;
    let made: T | undefined;
    load().then((start) => {
      if (gone || !canvas.current) return;
      made = start(canvas.current);
      setPicture(made);
    });
    return () => {
      gone = true;
      made?.stop();
    };
  }, [load, when]);
  useEffect(() => picture?.setPaused(paused), [picture, paused]);

  return [canvas, picture] as const;
}
