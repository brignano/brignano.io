"use client";

import IconTip, { opensTip } from "@/components/icon-tip";
import { useHoliday } from "@/lib/use-holiday";

const TIP = "snow-toggle-tip";

/**
 * Christmas week's off switch, beside the theme button (ADR-0016). It turns
 * the snow, lights and trees off and back on, and is only there that week.
 */
export default function SnowToggle() {
  const { holiday, today, turn } = useHoliday();
  if (today !== "winter") return null;
  const on = holiday?.id === "winter";
  return (
    <IconTip id={TIP} label={on ? "Turn off the snow" : "Turn on the snow"} fallback="below" className="shrink-0">
      <button
        type="button"
        onClick={() => turn(!on)}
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
  );
}
