"use client";

import { useEffect, useRef, useState } from "react";

const CONFETTI = ["var(--danger)", "var(--attention)", "var(--action)", "var(--mark-magenta)", "var(--mark-teal)"];

/** One short fall of paper, over the page but never in the way of a tap. */
function confetti() {
  const box = document.createElement("div");
  box.className = "ny-confetti";
  box.setAttribute("aria-hidden", "true");
  document.body.append(box);
  const n = window.innerWidth < 640 ? 60 : 130;
  const falls = Array.from({ length: n }, (_, i) => {
    const bit = document.createElement("i");
    bit.style.left = `${Math.random() * 100}%`;
    bit.style.background = CONFETTI[i % CONFETTI.length];
    box.append(bit);
    const drift = (Math.random() - 0.5) * 220;
    const spin = (Math.random() - 0.5) * 1400;
    return bit.animate(
      [
        { transform: "translate(0, -5vh) rotate3d(1, 1, 0, 0deg)" },
        { transform: `translate(${drift}px, 105vh) rotate3d(1, ${Math.random()}, 0.4, ${spin}deg)` },
      ],
      { duration: 2600 + Math.random() * 2400, delay: Math.random() * 900, easing: "cubic-bezier(.2,.4,.6,1)", fill: "both" },
    ).finished;
  });
  Promise.allSettled(falls).then(() => box.remove());
}

const clock = (s: number) =>
  `${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

/** The ball: rings of round crystals, like the one Times Square has had since 2025. */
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

type Stage = "waiting" | "dropping" | "landed";

/**
 * New Year's (ADR-0018): the Times Square ball on its pole, with the time left
 * where the visitor is. In the last minute of the year it comes down by itself,
 * as the real one does from 11:59. Nobody has to wait for that: the button
 * gives anyone their own last ten seconds. `day` 0 is New Year's Eve.
 */
export default function NewYearBall({ day }: { day: number }) {
  const [now, setNow] = useState(() => new Date());
  const [eve] = useState(() => {
    const d = new Date();
    return { end: new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime(), year: d.getFullYear() + (d.getMonth() === 11 ? 1 : 0) };
  });
  const [stage, setStage] = useState<Stage>("waiting");
  const [count, setCount] = useState(10);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const cheered = useRef(false);

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    const pending = timers.current;
    return () => {
      clearInterval(t);
      pending.forEach(clearTimeout);
    };
  }, []);

  const left = Math.max(0, Math.ceil((eve.end - now.getTime()) / 1000));
  const isNew = day >= 1 || left === 0;

  const cheer = () => {
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) confetti();
  };
  // Midnight, for whoever is here to see it.
  useEffect(() => {
    if (day >= 1 || left > 0 || cheered.current) return;
    cheered.current = true;
    cheer();
  }, [day, left]);

  const drop = () => {
    const later = (ms: number, f: () => void) => timers.current.push(setTimeout(f, ms));
    timers.current.forEach(clearTimeout);
    timers.current.length = 0;
    const land = () => {
      setStage("landed");
      cheer();
      if (!isNew) later(9000, () => setStage("waiting"));
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return land();
    // Back to the top first when it is already down.
    const up = stage === "landed" || isNew ? 900 : 60;
    setCount(10);
    setStage("dropping");
    setFalling(false);
    later(up, () => setFalling(true));
    for (let i = 1; i < 10; i++) later(up + i * 1000, () => setCount(10 - i));
    later(up + 10_000, land);
  };
  const [falling, setFalling] = useState(false);

  const last = !isNew && left <= 60;
  const down = stage === "landed" || (stage === "waiting" && isNew);
  const at = down ? 1 : stage === "dropping" ? (falling ? 1 : 0) : last ? 1 - (left - 1) / 60 : 0;
  const ease = stage === "dropping" && falling ? "10s linear" : last && stage === "waiting" ? "1s linear" : "0.8s ease-in-out";

  const busy = stage === "dropping" || last;

  return (
    <section aria-label="New Year" className="holiday-spot ny" data-lit={down ? "" : undefined}>
      <div className="ny-pole" aria-hidden="true">
        <svg
          viewBox="0 0 100 100"
          className="ny-ball"
          onClick={busy ? undefined : drop}
          style={{ "--at": at, transition: `transform ${ease}` } as React.CSSProperties}
        >
          <circle cx="50" cy="50" r="48" fill="var(--ny-ball)" stroke="var(--ny-rim)" strokeWidth="1.5" />
          {CRYSTALS.map((c, i) => (
            <circle key={i} cx={c.x} cy={c.y} r={c.r} fill={c.fill} className="ny-crystal" style={{ "--d": `${-c.d}s` } as React.CSSProperties} />
          ))}
        </svg>
      </div>
      <div className="holiday-says">
        {down ? (
          <p role="status">
            <strong className="num ny-big">{eve.year}</strong>
            <span>Happy New Year!</span>
          </p>
        ) : (
          <p>
            <strong className="num ny-big">{stage === "dropping" ? count : last && left <= 10 ? left : clock(left)}</strong>
            <span>{stage === "dropping" ? "Count it down" : `until ${eve.year}, where you are`}</span>
          </p>
        )}
        <button type="button" className="btn btn-secondary btn-sm" onClick={drop} disabled={busy}>
          {down ? "Drop it again" : "Drop the ball"}
        </button>
      </div>
    </section>
  );
}
