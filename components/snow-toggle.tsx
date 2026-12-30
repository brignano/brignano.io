"use client";

import { usePathname } from "next/navigation";
import IconTip, { opensTip } from "@/components/icon-tip";
import { useHoliday } from "@/lib/use-holiday";

const TIP = "snow-toggle-tip";

/**
 * Winter's off switch, beside the theme button (ADR-0022). It turns the snow
 * off and back on, and Christmas's lights and trees with it. CSS shows it, from
 * before the first paint: on the home page all winter, and on every page in
 * Christmas week, when they all have lights (`.snow-toggle` in globals.css).
 */
export default function SnowToggle() {
  const home = usePathname() === "/";
  const { snow: on, turnSnow } = useHoliday();
  return (
    <span className="snow-toggle" data-home={home ? "" : undefined}>
      <IconTip
        id={TIP}
        label={on ? "Turn off the snow" : "Turn on the snow"}
        fallback="below"
        className="shrink-0"
      >
        <button
          type="button"
          onClick={() => turnSnow(!on)}
          aria-labelledby={TIP}
          {...opensTip(TIP)}
          className="btn btn-icon shrink-0 rounded-full bg-card text-ink-soft hover:bg-surface-hover hover:text-interactive-ink"
        >
          {/* Lucide's snowflake: Heroicons and the design system have none yet (brignano/design#270). */}
          <svg
            viewBox="0 0 24 24"
            className="size-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="m10 20-1.25-2.5L6 18M10 4 8.75 6.5 6 6M14 20l1.25-2.5L18 18M14 4l1.25 2.5L18 6M17 21l-3-6h-4M17 3l-3 6 1.5 3M2 12h6.5L10 9M20 10l-1.5 2 1.5 2M22 12h-6.5L14 15M4 10l1.5 2L4 14M7 21l3-6-1.5-3M7 3l3 6h4" />
            {!on && <path d="M3 3l18 18" strokeWidth="2" />}
          </svg>
        </button>
      </IconTip>
    </span>
  );
}
