"use client";

import { useState, type CSSProperties } from "react";
import styles from "./deck.module.css";
import Frame from "./frame";
import { place, SHEET } from "./place";

// August 2025. The two nights left empty between stays, and what they cost, are
// the example on hoststats.brignano.io.
const NIGHTS: { from: number; to: number; booked: boolean }[] = [
  { from: 1, to: 3, booked: true },
  { from: 4, to: 9, booked: false },
  { from: 10, to: 13, booked: true },
  { from: 14, to: 19, booked: false },
  { from: 20, to: 24, booked: true },
  { from: 25, to: 26, booked: false },
  { from: 27, to: 31, booked: true },
];
const LOST = 25;
const STARTS_ON = 4; // a Friday; weeks start on Monday
const DAY = 55;

/** One bar for each week the nights fall in. */
function bars(from: number, to: number) {
  const out: { wide: boolean; style: CSSProperties }[] = [];
  for (let d = from; d <= to; ) {
    const cell = d - 1 + STARTS_ON;
    const n = Math.min(to - d + 1, 7 - (cell % 7));
    out.push({
      wide: n > 1,
      style: { ...place(8 + (cell % 7) * DAY, 30 + Math.floor(cell / 7) * 39), width: `${((n * DAY - 6) / SHEET.w) * 100}%` },
    });
    d += n;
  }
  return out;
}

const SAYS = {
  start: ["Tap the empty nights nobody will book.", "An example month. Solid is booked."],
  no: ["Those can still sell.", "Look for a hole too short to book."],
  yes: ["Two nights, about $453.", "Too short to book between stays."],
};

/** A month of an Airbnb, with one gap too short for anyone to book. */
export default function HostStats() {
  const [found, setFound] = useState<keyof typeof SAYS>("start");
  const [head, line] = SAYS[found];
  return (
    <Frame slug="hoststats" step={found} head={head} line={line}>
      {["M", "T", "W", "T", "F", "S", "S"].map((day, i) => (
        <small key={i} aria-hidden="true" className={styles.day} style={{ left: `${((8 + i * DAY + 24.5) / SHEET.w) * 100}%` }}>
          {day}
        </small>
      ))}
      {NIGHTS.map(({ from, to, booked }) =>
        bars(from, to).map(({ wide, style }, i) => {
          if (booked) return <span key={`${from}-${i}`} className={styles.stay} style={style}>{wide && `${to - from + 1} nights`}</span>;
          const hit = found === "yes" && from === LOST;
          return (
            <button
              key={`${from}-${i}`}
              type="button"
              className={styles.hole}
              data-hit={hit ? "" : undefined}
              aria-label={`August ${from} to ${to}, empty`}
              style={style}
              onClick={() => setFound(from === LOST ? "yes" : "no")}
            >
              {hit && "$453"}
            </button>
          );
        })
      )}
    </Frame>
  );
}
