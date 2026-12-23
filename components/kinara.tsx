"use client";

import { useEffect, useRef, useState } from "react";
import { KINARA_ORDER, PRINCIPLES, kwanzaaDay } from "@/lib/kwanzaa";

const BASE = 116;
const x = (i: number) => 30 + i * 30;
const top = (i: number) => (i === 3 ? 34 : 46);
const color = (i: number) =>
  i < 3 ? "var(--danger)" : i > 3 ? "var(--success)" : "var(--kw-black)";

/**
 * Kwanzaa (ADR-0017): a kinara on its mat, holding still until the days so far
 * are lit one at a time in their traditional order. Pass over it and the
 * flames lean out of the way; the words beside it name the principle of the
 * candle you are on, then go back to today's. Nothing puts a candle out.
 */
export default function Kinara({
  day,
  className = "",
}: {
  day: number;
  className?: string;
}) {
  const today = kwanzaaDay(day);
  const [lit, setLit] = useState(0);
  const [looking, setLooking] = useState<number | null>(null);
  const svg = useRef<SVGSVGElement>(null);
  const back = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let n = 0;
    const next = () => {
      n = still ? today : n + 1;
      setLit(n);
      if (n < today) t = setTimeout(next, 650);
    };
    let t = setTimeout(next, still ? 0 : 900);
    return () => clearTimeout(t);
  }, [today]);
  useEffect(() => () => clearTimeout(back.current), []);

  const lean = (at: number | null) => {
    svg.current?.querySelectorAll<SVGGElement>(".kw-flame").forEach((el) => {
      const gap = at === null ? 99 : Number(el.dataset.x) - at;
      const push = Math.max(0, 1 - Math.abs(gap) / 34);
      el.style.setProperty("--lean", `${(gap < 0 ? -42 : 42) * push}deg`);
    });
  };
  const pass = (e: React.PointerEvent) => {
    if (!svg.current) return;
    const r = svg.current.getBoundingClientRect();
    const at = ((e.clientX - r.left) / r.width) * 240;
    lean(at);
    const i = Math.min(6, Math.max(0, Math.round((at - 30) / 30)));
    clearTimeout(back.current);
    setLooking(KINARA_ORDER.indexOf(i));
    // A finger leaves no "pointer gone" behind it, so let go after a moment.
    if (e.pointerType !== "mouse") back.current = setTimeout(leave, 3500);
  };
  const leave = () => {
    lean(null);
    clearTimeout(back.current);
    back.current = setTimeout(() => setLooking(null), 900);
  };

  const n = looking ?? today - 1;
  const [name, meaning] = PRINCIPLES[n];
  return (
    <div
      data-print-hide
      className={`kinara ${className}`}
      style={{ "--lit": lit / 7 } as React.CSSProperties}
    >
      <div className="kinara-stand">
        <div className="kinara-glow" aria-hidden="true" />
        <svg
          ref={svg}
          viewBox="0 0 240 142"
          aria-hidden="true"
          onPointerMove={pass}
          onPointerDown={pass}
          onPointerLeave={(e) => e.pointerType === "mouse" && leave()}
        >
          {/* The mat (mkeka) everything else is set on. */}
          {Array.from({ length: 24 }, (_, i) => (
            <g key={i}>
              <rect
                x={i * 10}
                y="130"
                width="10"
                height="6"
                fill={
                  i % 2
                    ? "var(--kw-straw)"
                    : ["var(--kw-black)", "var(--danger)", "var(--success)"][
                        (i / 2) % 3
                      ]
                }
              />
              <rect
                x={i * 10}
                y="136"
                width="10"
                height="6"
                fill={
                  i % 2
                    ? ["var(--kw-black)", "var(--danger)", "var(--success)"][
                        ((i - 1) / 2 + 1) % 3
                      ]
                    : "var(--kw-straw)"
                }
              />
            </g>
          ))}
          <path
            d={`M14 ${BASE} H226 L220 ${BASE + 8} H150 Q142 ${BASE + 14} 160 ${BASE + 14} H80 Q98 ${BASE + 14} 90 ${BASE + 8} H20 Z`}
            fill="var(--kw-wood)"
          />
          {Array.from({ length: 7 }, (_, i) => (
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
              <path
                d={`M${x(i)} ${top(i)} v-5`}
                stroke="var(--ink-soft)"
                strokeWidth="1.5"
              />
              <rect
                x={x(i) - 9}
                y={BASE - 5}
                width="18"
                height="7"
                rx="2"
                fill="var(--kw-wood)"
              />
              {KINARA_ORDER.indexOf(i) < lit && (
                <g className="kw-flame" data-x={x(i)}>
                  <g
                    className="kw-flicker"
                    style={{ "--d": `${i * -0.37}s` } as React.CSSProperties}
                  >
                    <path
                      d={`M${x(i)} ${top(i) - 26} q8 11 6 18 a6 6 0 0 1 -12 0 q-1 -6 6 -18z`}
                      fill="var(--attention)"
                    />
                    <ellipse
                      cx={x(i)}
                      cy={top(i) - 6.5}
                      rx="2.6"
                      ry="4.6"
                      fill="var(--kw-heart)"
                    />
                  </g>
                </g>
              )}
            </g>
          ))}
          {/* The whole height of the candles answers, not only the drawn parts. */}
          <rect
            width="240"
            height="142"
            fill="transparent"
            className="kw-hit"
          />
        </svg>
      </div>
      <p className="kinara-words">
        <span className="text-ink-soft">Kwanzaa, day {n + 1}</span>
        <strong>{name}</strong>
        <span className="text-ink-soft">{meaning}</span>
      </p>
    </div>
  );
}
