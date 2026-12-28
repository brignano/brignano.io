"use client";

import { useEffect, useRef, useState } from "react";
import { candlelight } from "@/lib/candlelight";
import { KINARA_ORDER, PRINCIPLES, kwanzaaDay } from "@/lib/kwanzaa";

const BASE = 116;
const x = (i: number) => 30 + i * 30;
const top = (i: number) => (i === 3 ? 34 : 46);
const color = (i: number) =>
  i < 3 ? "var(--kw-red)" : i > 3 ? "var(--kw-green)" : "var(--kw-black)";

/** A flame standing on (0, 0). */
function Flame({ delay = 0 }: { delay?: number }) {
  return (
    <g className="kw-flicker" style={{ "--d": `${delay}s` } as React.CSSProperties}>
      <path d="M0 -24 q8 11 6 18 a6 6 0 0 1 -12 0 q-1 -6 6 -18z" fill="var(--attention)" />
      <ellipse cy="-4.5" rx="2.6" ry="4.6" fill="var(--kw-heart)" />
    </g>
  );
}

/**
 * Kwanzaa (ADR-0018). People greet each other with "Habari gani?" and the
 * answer is the day's principle. The page asks; the visitor answers by lighting
 * the day's candle with the taper beside the kinara (lib/candlelight.ts). The
 * candles for the days before are already lit. Lit flames lean away from a
 * passing hand.
 */
export default function KwanzaaGreeting({ day }: { day: number }) {
  const today = kwanzaaDay(day);
  // How many times it has been lit; each one catches and sparks afresh.
  const [times, setTimes] = useState(0);
  const answered = times > 0;
  const [name, meaning] = PRINCIPLES[today - 1];
  const kinara = useRef<SVGSVGElement>(null);
  const taper = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!taper.current || !kinara.current) return;
    const svg = kinara.current;
    return candlelight({
      taper: taper.current,
      tip: taper.current.querySelector(".kw-tip")!,
      wick: svg.querySelector(".kw-wick")!,
      burning: () => svg.querySelectorAll(".kw-burning .kw-spot"),
      onLit: () => setTimes((n) => n + 1),
      says: [name, meaning],
    });
  }, [name, meaning]);

  const lean = (e: React.PointerEvent) => {
    const r = kinara.current!.getBoundingClientRect();
    const hand = e.type === "pointerleave" ? -99 : ((e.clientX - r.left) / r.width) * 240;
    kinara.current!.querySelectorAll<SVGGElement>(".kw-burning").forEach((el) => {
      const gap = Number(el.dataset.x) - hand;
      const push = Math.max(0, 1 - Math.abs(gap) / 32);
      el.style.setProperty("--lean", `${(gap < 0 ? -48 : 48) * push}deg`);
    });
  };

  return (
    <section aria-label="Kwanzaa" className="holiday-spot kwanzaa" data-answered={answered ? "" : undefined}>
      <div className="kw-stage">
        <svg ref={kinara} viewBox="0 0 240 130" aria-hidden="true" onPointerMove={lean} onPointerLeave={lean} onClick={() => taper.current?.click()}>
          <path
            d={`M14 ${BASE} H226 L220 ${BASE + 7} H156 L166 130 H74 L84 ${BASE + 7} H20 Z`}
            fill="var(--kw-wood)"
          />
          {Array.from({ length: 7 }, (_, i) => {
            const nth = KINARA_ORDER.indexOf(i);
            const now = nth === today - 1;
            const wick = top(i) - 5;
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
                {now && <circle className="kw-wick" cx={x(i)} cy={wick - 3} r="7" fill="var(--attention)" />}
                {(nth < today - 1 || (now && answered)) && (
                  <g key={now ? times : 0} transform={`translate(${x(i)} ${wick + 3})`}>
                    <g className={now ? "kw-burning kw-new" : "kw-burning"} data-x={x(i)}>
                      <circle className="kw-spot" cy="-9" r="1" fill="none" />
                      <Flame delay={i * -0.37} />
                    </g>
                    {now &&
                      Array.from({ length: 9 }, (_, k) => (
                        <circle
                          key={k}
                          className="kw-spark"
                          cy="-10"
                          r={1 + (k % 3) * 0.5}
                          fill="var(--attention)"
                          style={{ "--sx": `${(k - 4) * 8}px`, "--sy": `${-26 - ((k * 17) % 30)}px`, "--d": `${(k % 4) * 0.05}s` } as React.CSSProperties}
                        />
                      ))}
                  </g>
                )}
              </g>
            );
          })}
        </svg>
        <button ref={taper} type="button" className="kw-taper" aria-label="Light today's candle">
          <svg viewBox="0 0 44 100" aria-hidden="true">
            <path d="M16 30 L30 96" stroke="var(--kw-wax)" strokeWidth="4.5" strokeLinecap="round" />
            <path d="M15.5 27 l.8 4" stroke="var(--ink-soft)" strokeWidth="1.5" />
            <g transform="translate(15.5 29)">
              <circle className="kw-tip" cy="-8" r="1" fill="none" />
              <Flame />
            </g>
          </svg>
        </button>
      </div>
      <p role="status" className="sr-only">{answered && `${name}: ${meaning}`}</p>
      <div className="holiday-says">
        {answered ? (
          <>
            <p className="kw-day">Kwanzaa, day {today}</p>
            <p>
              <strong lang="sw">{name}</strong>
              <span>{meaning}</span>
            </p>
          </>
        ) : (
          <>
            <p>
              <strong>Kwanzaa</strong>
              <span>Day {today} of 7, celebrating African American culture.</span>
            </p>
            <p>
              <span className="kw-long">
                <span lang="sw">Habari gani?</span> means &ldquo;what&rsquo;s the news?&rdquo; Light today&rsquo;s candle to answer.
              </span>
              <span className="kw-short">Light today&rsquo;s candle.</span>
            </p>
          </>
        )}
      </div>
    </section>
  );
}
