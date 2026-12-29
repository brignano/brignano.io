"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import HolidayClose from "@/components/holiday-close";
import { sceneMarkup } from "@/lib/holiday-scenes";
import HolidayLights from "@/components/holiday-lights";
import NewYearBall from "@/components/new-year-ball";
import { useHoliday } from "@/lib/use-holiday";

/**
 * What the season puts at the top of the page (ADR-0022), and the snow.
 *   Christmas: lights under the header, on every page (ADR-0016).
 *   New Year's: the ball drop, on the home page (ADR-0018).
 *   Fourth of July and Halloween: a drawn picture with one line under it, on
 *   the home page (ADR-0007, lib/holiday-scenes.ts). It is a band of its own,
 *   so it never covers text or takes clicks, and its gentle motion stops under
 *   reduced motion.
 *
 * The slot is always rendered. CSS gives it its height as soon as the pre-paint
 * script marks <html>, so filling it in after hydration never moves the page.
 */
export default function HolidayBand() {
  const home = usePathname() === "/";
  const { holiday, day, snow, hide } = useHoliday();

  // It snows on the home page all winter (lib/snow.ts, loaded only while it's
  // on). The header's snowflake button turns it off.
  const snowing = home && snow;
  useEffect(() => {
    if (!snowing) return;
    let gone = false;
    let stop: (() => void) | undefined;
    import("@/lib/snow").then(({ startSnow }) => {
      if (!gone) stop = startSnow();
    });
    return () => {
      gone = true;
      stop?.();
    };
  }, [snowing]);

  const scene = home && holiday ? sceneMarkup(holiday.id) : null;

  return (
    <div data-print-hide data-home={home ? "" : undefined} className="holiday-slot">
      {holiday?.id === "christmas" && <HolidayLights />}
      {home && holiday?.id === "new-year" && (
        <div className="holiday-spot-place">
          <NewYearBall key={day} day={day} />
          <HolidayClose label={holiday.label} onClose={hide} className="holiday-spot-close" word />
        </div>
      )}
      {holiday && scene && (
        <section aria-label={holiday.label} className="holiday-band">
          <div
            className="holiday-scene"
            // Built only from constants in lib/holiday-scenes.ts.
            dangerouslySetInnerHTML={{ __html: scene }}
          />
          <div className="holiday-line">
            <div className="max-w-6xl mx-auto flex items-center gap-3 md:gap-4">
              <p className="flex-1 font-semibold text-ink leading-snug">{holiday.line}</p>
              <HolidayClose label={holiday.label} onClose={hide} className="-mr-2 shrink-0" />
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
