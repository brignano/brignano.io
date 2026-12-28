"use client";

import { useLayoutEffect, useRef, useState } from "react";
import styles from "./deck.module.css";
import Frame from "./frame";

const SAYS = [
  ["It's your first day. Invite Sam.", "A pretend app. Just follow the steps."],
  ["The steps sit on the page itself.", "No manual to read."],
  ["One more.", "Then Sam's on the team."],
  ["Sam's in.", "And nobody had to explain it."],
];

const Person = ({ name, note }: { name: string; note?: string }) => (
  <>
    <i aria-hidden="true">{name[0]}</i>
    <b>{name}</b>
    <small>{note}</small>
  </>
);
const row = (y: number) => ({ top: `${(y / 228) * 100}%` });

/** A pretend team page with Guidebook's marker on whatever to click next. */
export default function Guidebook() {
  const [step, setStep] = useState(0);
  const target = useRef<HTMLButtonElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const next = () => setStep(step + 1);

  // The marker glides from one button to the next, so it is one element that
  // follows them, not a border on each.
  useLayoutEffect(() => {
    const [to, mark] = [target.current, ring.current];
    if (!to || !mark) return;
    const follow = () => {
      mark.style.left = `${to.offsetLeft - 5}px`;
      mark.style.top = `${to.offsetTop - 5}px`;
      mark.style.width = `${to.offsetWidth + 10}px`;
      mark.style.height = `${to.offsetHeight + 10}px`;
    };
    follow();
    const size = new ResizeObserver(follow);
    size.observe(to.offsetParent ?? to);
    return () => size.disconnect();
  }, [step]);

  const go = (words: string) => (
    <button key={words} ref={target} type="button" data-go className={styles.act} onClick={next}>
      {words}
    </button>
  );
  const [head, line] = SAYS[step];
  return (
    <Frame slug="guidebook" step={step} head={head} line={line}>
      <strong className={styles.title}>{["Team", "Who's joining?", "Sam Lee", "Team"][step]}</strong>
      {step === 0 && (
        <>
          {go("Invite")}
          <span className={styles.row} style={row(96)}><Person name="Jordan Kim" note="Admin" /></span>
          <span className={styles.row} style={row(150)}><Person name="Riley Chen" note="Member" /></span>
        </>
      )}
      {step === 1 && (
        <>
          <button ref={target} type="button" data-go className={styles.row} style={row(92)} onClick={next}><Person name="Sam Lee" /></button>
          <span className={styles.row} style={row(144)}><Person name="Ana Ruiz" /></span>
        </>
      )}
      {step === 2 && (
        <>
          {go("Send")}
          <span className={styles.row} style={row(92)}><Person name="Joins as a member" /></span>
        </>
      )}
      {step === 3 && (
        <>
          <span className={styles.row} style={row(78)}><Person name="Jordan Kim" note="Admin" /></span>
          <span className={styles.row} style={row(126)}><Person name="Riley Chen" note="Member" /></span>
          <span className={styles.row} style={row(174)}><Person name="Sam Lee" note="New" /></span>
        </>
      )}
      {step < 3 && (
        <div ref={ring} aria-hidden="true" className={styles.ring} data-row={step === 1 ? "" : undefined}>
          <span>Click here</span>
        </div>
      )}
    </Frame>
  );
}
