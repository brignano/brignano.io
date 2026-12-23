"use client";

import IconTip, { opensTip } from "@/components/icon-tip";
import { PAGE_HOLIDAYS } from "@/lib/holiday-pages";
import { useHoliday } from "@/lib/use-holiday";

const TIP = "holiday-toggle-tip";

/**
 * The off switch for a holiday that belongs to the whole page (ADR-0016),
 * beside the theme button and only there while one is on. It turns all of it
 * off and back on. The pre-paint script marks <html> with
 * `data-holiday-switch`, so CSS holds the button's space before it is known
 * which holiday it is, and the header never shifts.
 */
export default function HolidayToggle() {
  const { holiday, today, turn } = useHoliday();
  const it = today ? PAGE_HOLIDAYS[today] : undefined;
  const on = !!it && holiday?.id === today;
  return (
    <span className="holiday-switch">
      {it && (
        <IconTip
          id={TIP}
          label={`Turn ${on ? "off" : "on"} the ${it.thing}`}
          fallback="below"
          className="shrink-0"
        >
          <button
            type="button"
            onClick={() => turn(!on)}
            aria-labelledby={TIP}
            {...opensTip(TIP)}
            className="btn btn-icon shrink-0 rounded-full bg-card text-ink-soft hover:bg-surface-hover hover:text-interactive-ink"
          >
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
              <path d={it.icon} />
              {!on && <path d="M3 3l18 18" strokeWidth="2" />}
            </svg>
          </button>
        </IconTip>
      )}
    </span>
  );
}
