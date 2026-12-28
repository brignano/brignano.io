"use client";

import { useEffect, useState } from "react";
import { BLOCKS, HANDS, startOdds } from "@/lib/odds";
import { usePicture } from "@/lib/use-picture";
import styles from "./deck.module.css";
import Frame from "./frame";
import { place } from "./place";

const load = async () => startOdds;

const SUITS: Record<string, string> = {
  s: "M16 2C12 9 3 13 3 20a6.5 6.5 0 0 0 11 4.7C14 27 13 29 11 30h10c-2-1-3-3-3-5.3A6.5 6.5 0 0 0 29 20C29 13 20 9 16 2Z",
  c: "M16 2a6.3 6.3 0 0 1 5.4 9.6 6.4 6.4 0 1 1-3.4 11C18 26 19 29 21 30H11c2-1 3-4 3-7.4a6.4 6.4 0 1 1-3.4-11A6.3 6.3 0 0 1 16 2Z",
};
/** Diagonal lines across the back of a card, clipped to its frame. */
const HATCH = Array.from({ length: 15 }, (_, i) => {
  const s = 14 + i * 8; // across + down along this line, from the frame's corner
  const from = Math.max(0, s - 72);
  const to = Math.min(48, s);
  return to > from ? `M${6 + from} ${6 + s - from}L${6 + to} ${6 + s - to}` : "";
}).join("");

/** `card` is a rank and a suit ("10s"), or null for one face down. */
function PlayingCard({ card, x, y, nth }: { card: string | null; x: number; y: number; nth: number }) {
  return (
    <svg viewBox="0 0 60 84" aria-hidden="true" className={styles.playing} style={{ ...place(x, y), animationDelay: `${0.25 + nth * 0.11}s` }}>
      <rect x="1" y="1" width="58" height="82" rx="6" className={styles.stock} />
      {card ? (
        <>
          <text x="7" y="25">{card.slice(0, -1)}</text>
          <path transform="translate(20 38) scale(1.08)" d={SUITS[card.slice(-1)]} />
        </>
      ) : (
        <>
          <rect x="6" y="6" width="48" height="72" rx="3" className={styles.back} />
          <path d={HATCH} className={styles.back} />
        </>
      )}
    </svg>
  );
}

const MOVES = [
  { move: "hit", name: "Hit" },
  { move: "stand", name: "Stand" },
] as const;

/** Hit or stand, then a hundred dots for each: the filled ones are wins. */
export default function Breakeven() {
  const [canvas, odds] = usePicture(load, false);
  const [dealt, setDealt] = useState(0);
  const [called, setCalled] = useState<"hit" | "stand" | null>(null);
  const hand = HANDS[dealt % HANDS.length];
  const best = hand.hit > hand.stand ? "hit" : "stand";

  useEffect(() => odds?.show(called ? hand : null), [odds, called, hand]);

  return (
    <Frame
      slug="breakeven"
      step={`${dealt} ${called}`}
      head={!called ? "Hit or stand?" : called === best ? `Right, ${best}.` : `Better to ${best}.`}
      line={called ? `It wins about ${hand[best]} hands in 100.` : hand.say}
    >
      <canvas ref={canvas} aria-hidden="true" className={styles.canvas} />
      <div key={dealt} className="contents">
        <PlayingCard card={hand.me[0]} x={0} y={130} nth={0} />
        <PlayingCard card={hand.up} x={0} y={10} nth={1} />
        <PlayingCard card={hand.me[1]} x={68} y={130} nth={2} />
        <PlayingCard card={null} x={68} y={10} nth={3} />
      </div>
      <span className={styles.label} style={place(138, 43)}>Dealer</span>
      <span className={styles.label} style={place(138, 163)}>You</span>
      {MOVES.map(({ move, name }, i) =>
        called ? (
          <span key={move} className={styles.tally} data-best={move === best ? "" : undefined} style={place(BLOCKS[i] + 38, 124)}>
            {name} <b>{hand[move]}</b>
          </span>
        ) : (
          <button key={move} type="button" data-go className={`${styles.sign} ${styles.move}`} style={place(BLOCKS[i] + 38, 124)} onClick={() => setCalled(move)}>
            <span>{name}</span>
          </button>
        )
      )}
      {called && (
        <button
          type="button"
          data-go
          className={`${styles.sign} ${styles.wide}`}
          style={place(304, 176)}
          onClick={() => {
            setDealt(dealt + 1);
            setCalled(null);
          }}
        >
          <span>Next hand</span>
        </button>
      )}
    </Frame>
  );
}
