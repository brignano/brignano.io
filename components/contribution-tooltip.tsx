"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";

/** Gap between a day and its tooltip, in px. */
const GAP = 6;

/** How far a finger may wobble and still count as a tap, in px. */
const TAP_SLOP = 10;

/** Days to move for each arrow key: columns are weeks, rows are weekdays. */
const ARROWS: Record<string, number> = {
  ArrowLeft: -7,
  ArrowRight: 7,
  ArrowUp: -1,
  ArrowDown: 1,
};

/**
 * Whether the pointer is in the gap around a day. The outline on the open day
 * is thinner than the gap, so without this the tooltip would blink off there.
 */
function isBeside(day: SVGRectElement, { clientX: x, clientY: y }: PointerEvent) {
  const d = day.getBoundingClientRect();
  const gap = d.width / 2;
  return (
    x >= d.left - gap && x <= d.right + gap && y >= d.top - gap && y <= d.bottom + gap
  );
}

/**
 * Shows the design system's tooltip for the day under the pointer, finger or
 * keyboard cursor. The calendar stays server-rendered and is passed in as
 * `children`; each of its days carries its own text in `data-tip`, in date
 * order. One listener covers the whole grid, which is a single tab stop.
 */
export default function ContributionTooltip({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  const root = useRef<HTMLDivElement>(null);
  const tip = useRef<HTMLSpanElement>(null);
  const [day, setDay] = useState<SVGRectElement | null>(null);
  // Opened by a finger, so the tooltip stays until something closes it.
  const [touched, setTouched] = useState(false);
  // Where a touch on the open day or its tooltip began: lifting it there closes
  // them, sliding away from there moves to another day instead.
  const closing = useRef<{ x: number; y: number } | null>(null);

  // Mark the day and place the tooltip above it, kept inside the grid's width.
  useLayoutEffect(() => {
    const box = root.current;
    const el = tip.current;
    if (!day || !box || !el) return;
    day.setAttribute("data-active", "");
    const place = () => {
      const b = box.getBoundingClientRect();
      const d = day.getBoundingClientRect();
      const centred = d.left - b.left + d.width / 2 - el.offsetWidth / 2;
      const left = Math.max(0, Math.min(centred, b.width - el.offsetWidth));
      el.style.left = `${left}px`;
      el.style.top = `${d.top - b.top - el.offsetHeight - GAP}px`;
    };
    place();
    window.addEventListener("resize", place);
    return () => {
      window.removeEventListener("resize", place);
      day.removeAttribute("data-active");
    };
  }, [day]);

  // A tap leaves the tooltip open, so a tap outside the graph, or Esc, closes it.
  useEffect(() => {
    if (!day) return;
    const onPointerDown = (e: globalThis.PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setDay(null);
    };
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") setDay(null);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [day]);

  // Scrolling away closes a tapped day. Not for the mouse, which closes it by
  // leaving, or the keyboard, where moving focus scrolls the page itself.
  useEffect(() => {
    if (!day || !touched) return;
    const onScroll = () => setDay(null);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [day, touched]);

  // Looked up by position because a dragging finger keeps its first target, and
  // through the tooltip, which a finger sliding along the days passes under.
  const dayAt = (e: PointerEvent) =>
    document
      .elementsFromPoint(e.clientX, e.clientY)
      .find(
        (el): el is SVGRectElement =>
          el.matches("[data-tip]") && !!root.current?.contains(el)
      ) ?? null;

  const onPointerDown = (e: PointerEvent) => {
    const mouse = e.pointerType === "mouse";
    setTouched(!mouse);
    if (mouse) return;
    const hit = dayAt(e);
    const onOpenDay =
      day !== null && (hit === day || !!tip.current?.contains(e.target as Node));
    closing.current = onOpenDay ? { x: e.clientX, y: e.clientY } : null;
    if (!onOpenDay) setDay(hit);
  };

  const onPointerMove = (e: PointerEvent) => {
    const from = closing.current;
    if (from && Math.hypot(e.clientX - from.x, e.clientY - from.y) < TAP_SLOP) return;
    const hit = dayAt(e);
    if (hit) {
      if (hit === day) return;
      closing.current = null;
      setTouched(e.pointerType !== "mouse");
      setDay(hit);
    } else if (e.pointerType === "mouse" && !(day && isBeside(day, e))) {
      setDay(null);
    }
  };

  const days = () =>
    Array.from(
      root.current?.querySelectorAll<SVGRectElement>("[data-tip]") ?? []
    );

  const onKeyDown = (e: KeyboardEvent) => {
    // Alt or Cmd with an arrow is the browser's Back and Forward.
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const all = days();
    const at = day ? all.indexOf(day) : -1;
    let next: number;
    if (e.key === "Home") next = 0;
    else if (e.key === "End") next = all.length - 1;
    else if (e.key in ARROWS) next = at < 0 ? all.length - 1 : at + ARROWS[e.key];
    else return;
    e.preventDefault();
    setTouched(false);
    if (all[next]) setDay(all[next]);
  };

  return (
    <div
      ref={root}
      role="group"
      tabIndex={0}
      aria-label={`${label}. Use the arrow keys to read each day.`}
      className="relative touch-pan-y rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-interactive-ink"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={() => {
        if (closing.current) setDay(null);
        closing.current = null;
      }}
      onPointerCancel={() => {
        closing.current = null;
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === "mouse") setDay(null);
      }}
      onFocus={(e) => {
        // Keyboard focus opens on the latest day; a click picks its own.
        if (e.currentTarget.matches(":focus-visible")) {
          setDay((current) => current ?? days().at(-1) ?? null);
        }
      }}
      onBlur={() => setDay(null)}
      onKeyDown={onKeyDown}
    >
      {children}
      {day && (
        // `.tooltip` waits hidden for its own trigger; this one is mounted only
        // while it shows, so those rules are switched off here.
        <span
          ref={tip}
          aria-hidden="true"
          // Under a mouse the tooltip must not cover the days behind it; under
          // a finger it takes the tap that closes it.
          className={`tooltip ${touched ? "" : "pointer-events-none"}`}
          style={{
            position: "absolute",
            inset: "auto",
            margin: 0,
            translate: "none",
            visibility: "visible",
            opacity: 1,
            transition: "none",
            zIndex: "var(--z-float)",
          }}
        >
          {day.dataset.tip}
        </span>
      )}
      <span role="status" className="sr-only">
        {day?.dataset.tip}
      </span>
    </div>
  );
}
