"use client";

import { useState } from "react";
import { KINARA_ORDER, PRINCIPLES, kwanzaaDay } from "@/lib/kwanzaa";

const BASE = 116;
const x = (i: number) => 30 + i * 30;
const top = (i: number) => (i === 3 ? 34 : 46);
const color = (i: number) =>
  i < 3 ? "var(--danger)" : i > 3 ? "var(--success)" : "var(--kw-black)";

/** The button is gone once it is pressed, so focus goes to the answer. */
const hear = (p: HTMLParagraphElement | null) => p?.focus({ preventScroll: true });

/**
 * Kwanzaa (ADR-0018). People greet each other with "Habari gani?" and the
 * answer is the day's principle. The page asks; the visitor answers, and that
 * lights the day's candle. The days before are already lit.
 */
export default function KwanzaaGreeting({ day }: { day: number }) {
  const today = kwanzaaDay(day);
  const [answered, setAnswered] = useState(false);
  const [name, meaning] = PRINCIPLES[today - 1];
  const lit = answered ? today : today - 1;

  return (
    <section aria-label="Kwanzaa" className="holiday-spot kwanzaa">
      <svg viewBox="0 0 240 130" aria-hidden="true">
        <path
          d={`M14 ${BASE} H226 L220 ${BASE + 7} H156 L166 130 H74 L84 ${BASE + 7} H20 Z`}
          fill="var(--kw-wood)"
        />
        {Array.from({ length: 7 }, (_, i) => {
          const nth = KINARA_ORDER.indexOf(i);
          return (
            <g key={i}>
              <rect
                x={x(i) - 6}
                y={top(i)}
                width="12"
                height={BASE - top(i)}
                rx="1.5"
                fill={color(i)}
                stroke={i === 3 ? "var(--kw-edge)" : "none"}
              />
              <path d={`M${x(i)} ${top(i)} v-5`} stroke="var(--ink-soft)" strokeWidth="1.5" />
              <rect x={x(i) - 9} y={BASE - 5} width="18" height="7" rx="2" fill="var(--kw-wood)" />
              {nth < lit && (
                <g className={nth === today - 1 ? "kw-flame kw-new" : "kw-flame"}>
                  <circle cx={x(i)} cy={top(i) - 12} r="17" fill="var(--attention)" opacity="0.14" />
                  <g className="kw-flicker" style={{ "--d": `${i * -0.37}s` } as React.CSSProperties}>
                    <path
                      d={`M${x(i)} ${top(i) - 26} q8 11 6 18 a6 6 0 0 1 -12 0 q-1 -6 6 -18z`}
                      fill="var(--attention)"
                    />
                    <ellipse cx={x(i)} cy={top(i) - 6.5} rx="2.6" ry="4.6" fill="var(--kw-heart)" />
                  </g>
                </g>
              )}
            </g>
          );
        })}
      </svg>
      <div className="holiday-says">
        {answered ? (
          <p tabIndex={-1} ref={hear}>
            <strong lang="sw">{name}</strong>
            <span>{meaning}</span>
            <span>Day {today} of Kwanzaa</span>
          </p>
        ) : (
          <>
            <p>
              <strong lang="sw">Habari gani?</strong>
              <span>What&rsquo;s the news? Today&rsquo;s answer:</span>
            </p>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setAnswered(true)}>
              <span lang="sw">{name}</span>
            </button>
          </>
        )}
      </div>
    </section>
  );
}
