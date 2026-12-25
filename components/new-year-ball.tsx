"use client";

import { useEffect, useRef, useState } from "react";
import { ballDrop } from "@/lib/ball-drop";

const clock = (s: number) =>
  `${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

/** Rings of round crystals, like the ball Times Square has had since 2025. */
const CRYSTALS = [
  [0, 0],
  ...Array.from({ length: 6 }, (_, i) => [15, i * 60]),
  ...Array.from({ length: 12 }, (_, i) => [29, i * 30 + 15]),
  ...Array.from({ length: 18 }, (_, i) => [41, i * 20]),
].map(([r, a], i) => ({
  x: +(50 + r * Math.cos((a * Math.PI) / 180)).toFixed(1),
  y: +(50 + r * Math.sin((a * Math.PI) / 180)).toFixed(1),
  r: r === 41 ? 4.6 : r === 29 ? 6 : 6.8,
  fill: ["var(--ny-white)", "var(--mark-teal)", "var(--attention)", "var(--mark-magenta)", "var(--action)"][(i * 7) % 5],
  d: (i * 0.37) % 2,
}));

/**
 * New Year's (ADR-0018): the Times Square ball on its pole, with the time left
 * where the visitor is. Grab it and drop it down the whole screen for your own
 * fireworks, as often as you like (lib/ball-drop.ts). In the last minute of the
 * year it comes down by itself, as the real one does from 11:59. `day` 0 is New
 * Year's Eve.
 */
export default function NewYearBall({ day }: { day: number }) {
  const [now, setNow] = useState(() => new Date());
  const [eve] = useState(() => {
    const d = new Date();
    return {
      end: new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime(),
      year: d.getFullYear() + (d.getMonth() === 11 ? 1 : 0),
    };
  });
  const [landed, setLanded] = useState(false);
  const root = useRef<HTMLElement>(null);
  const ball = useRef<HTMLButtonElement>(null);
  const count = useRef<HTMLSpanElement>(null);
  const drop = useRef<ReturnType<typeof ballDrop>>(undefined);

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    if (!root.current || !ball.current || !count.current) return;
    const pole = root.current.querySelector<HTMLElement>(".ny-pole")!;
    drop.current = ballDrop({
      root: root.current,
      ball: ball.current,
      count: count.current,
      year: String(eve.year),
      rest: () => Number(pole.style.getPropertyValue("--at")) * (pole.offsetHeight - ball.current!.offsetHeight),
      onLand: () => setLanded(true),
      onBack: () => setLanded(false),
    });
    return () => drop.current?.stop();
  }, [eve]);

  const left = Math.max(0, Math.ceil((eve.end - now.getTime()) / 1000));
  const isNew = day >= 1 || left === 0;
  // Midnight, for whoever is here to see it.
  useEffect(() => {
    if (day < 1 && left === 0) drop.current?.midnight();
  }, [day, left]);

  const at = isNew ? 1 : left <= 60 ? 1 - (left - 1) / 60 : 0;
  const cheer = isNew || landed;

  return (
    <section ref={root} aria-label="New Year" className="holiday-spot ny">
      <div className="ny-pole" style={{ "--at": at } as React.CSSProperties}>
        <button ref={ball} type="button" className="ny-ball" aria-label="Drop the ball">
          <svg viewBox="0 0 100 100" aria-hidden="true">
            <circle cx="50" cy="50" r="48" fill="var(--ny-ball)" stroke="var(--ny-rim)" strokeWidth="1.5" />
            {CRYSTALS.map((c, i) => (
              <circle
                key={i}
                cx={c.x}
                cy={c.y}
                r={c.r}
                fill={c.fill}
                className="ny-crystal"
                style={{ "--d": `${-c.d}s` } as React.CSSProperties}
              />
            ))}
          </svg>
          <span ref={count} className="ny-count num" aria-hidden="true" />
        </button>
      </div>
      <p role="status" className="sr-only">{landed && `${eve.year}. Happy New Year!`}</p>
      <div className="holiday-says">
        <p>
          <strong className="num">{cheer ? eve.year : left <= 10 ? left : clock(left)}</strong>
          <span>{cheer ? "Happy New Year!" : `until ${eve.year}, where you are`}</span>
          <span>Pull the ball down and let go.</span>
        </p>
      </div>
    </section>
  );
}
