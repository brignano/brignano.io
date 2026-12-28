"use client";

import { useEffect, useState } from "react";
import { PARTS, SITE, startOutage } from "@/lib/outage";
import { usePicture } from "@/lib/use-picture";
import styles from "./deck.module.css";
import Frame, { type SceneProps } from "./frame";
import { place } from "./place";

const load = async () => startOutage;

const ICONS: Record<string, string> = {
  Website: "M3 5h18v14H3zM3 9h18M6 7h.01M8.5 7h.01",
  Orders: "M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9",
  Payments: "M3 6h18v12H3zM3 10h18M6 15h4",
  Accounts: "M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0M4 21a8 8 0 0 1 16 0",
};
const Icon = ({ name }: { name: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={ICONS[name]} />
  </svg>
);

const SAYS = {
  down: ["Tap the red piece.", "A sample app whose website just went down."],
  found: ["The last update broke it.", "Now undo it."],
  fixed: ["And everyone's back in.", "Driftwood found the bad update."],
};

/** Visitors pile up behind a website that is down. Tap it to see what broke it,
 *  undo that update, and they pour back in. */
export default function Driftwood(pause: SceneProps) {
  const [canvas, visitors] = usePicture(load, pause.paused);
  const [state, setState] = useState<keyof typeof SAYS>("down");
  const down = state !== "fixed";
  const [head, line] = SAYS[state];

  useEffect(() => visitors?.set(down), [visitors, down]);

  return (
    <Frame slug="driftwood" step={state} head={head} line={line} pause={pause}>
      <canvas ref={canvas} aria-hidden="true" className={styles.canvas} />
      <span className={styles.label} style={place(0, 210)}>Visitors</span>
      {PARTS.map(([name, x, y]) => (
        <span key={name} className={styles.part} style={place(x, y)}>
          <Icon name={name} />
          <b>{name}</b>
        </span>
      ))}
      <button
        type="button"
        className={`${styles.part} ${styles.site}`}
        data-down={down ? "" : undefined}
        aria-label={down ? "Website, down" : "Website, working"}
        style={place(...SITE)}
        // Once it works again, tapping it breaks it again, to play once more.
        onClick={() => setState(down ? "found" : "down")}
      >
        <Icon name="Website" />
        <b>{down ? "Website is down" : "Website"}</b>
      </button>
      {state === "found" && (
        <>
          <span className={styles.tie} style={place(SITE[0], 62)} />
          <button type="button" data-go className={`${styles.sign} ${styles.wide}`} style={place(SITE[0], 48)} onClick={() => setState("fixed")}>
            <span>Undo last update</span>
          </button>
        </>
      )}
    </Frame>
  );
}
