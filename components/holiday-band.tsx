"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { XMarkIcon } from "@heroicons/react/24/outline";
import IconTip, { opensTip } from "@/components/icon-tip";
import { sceneLine, sceneMarkup, sceneStep } from "@/lib/holiday-scenes";
import HolidayLights from "@/components/holiday-lights";
import KwanzaaGreeting from "@/components/kwanzaa-greeting";
import NewYearBall from "@/components/new-year-ball";
import { useHoliday } from "@/lib/use-holiday";

const SPOTS: Record<string, React.ComponentType<{ day: number }>> = {
  kwanzaa: KwanzaaGreeting,
  "new-year": NewYearBall,
};

/**
 * The holiday band (ADR-0007, wireframe proposals/wireframes/
 * holiday-moments.html). On the home page, while a holiday is on: a drawn
 * picture of it (lib/holiday-scenes.ts) and one line underneath that says
 * something only that holiday has (which night of Hanukkah) and a
 * close button that hides it for that holiday only. Other pages only get the
 * holiday's colour on the logo cursor. Christmas week is different: no band,
 * lights on every page (ADR-0016). Kwanzaa and New Year's have no band either:
 * each is one small thing in one place (ADR-0018).
 *
 * The picture is a band of its own, not laid over the page, so it never
 * covers text or takes clicks or focus. Its gentle motion (twinkling lights,
 * flickering candles, fireworks) stops under reduced motion (globals.css).
 *
 * The slot is always rendered. On the home page, CSS gives it the band's
 * height as soon as the pre-paint script marks <html> with `data-holiday`,
 * so the band filling in after hydration never moves the page; elsewhere it
 * keeps the page's usual top space.
 */
export default function HolidayBand() {
  const home = usePathname() === "/";
  const { holiday, day, hide } = useHoliday();

  // Christmas week has no band (ADR-0016): lights hang under the header, trees
  // stand on the footer, and it snows on the home page (lib/snow.ts, loaded
  // only while it's on). The header's snowflake button turns it all off.
  const snowing = home && holiday?.id === "winter";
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

  if (holiday?.id === "winter") {
    return (
      <div data-print-hide data-home={home ? "" : undefined} className="holiday-slot">
        <HolidayLights />
      </div>
    );
  }

  // One thing from that holiday's own customs, in one place on the home page
  // (ADR-0018). Its space is held by CSS from before the first paint.
  const Spot = holiday ? SPOTS[holiday.id] : undefined;
  if (Spot) {
    return (
      <div data-print-hide data-home={home ? "" : undefined} className="holiday-slot">
        {home && (
          <div className="holiday-spot-place">
            <Spot key={day} day={day} />
          </div>
        )}
      </div>
    );
  }

  const show = home && holiday;
  const scene = show ? sceneMarkup(holiday.id, sceneStep(holiday.id, day)) : null;

  return (
    <div data-print-hide data-home={home ? "" : undefined} className="holiday-slot">
      {show && (
        <section aria-label={holiday.label} className="holiday-band">
          {scene && (
            <div
              className="holiday-scene"
              // Built only from constants in lib/holiday-scenes.ts.
              dangerouslySetInnerHTML={{ __html: scene }}
            />
          )}
          <div className="holiday-line">
            <div className="max-w-6xl mx-auto flex items-center gap-3 md:gap-4">
              <p className="flex-1 font-semibold text-ink leading-snug">
                {sceneLine(holiday, day)}
                {!scene && (
                  <span aria-hidden="true" className="ml-1.5">
                    {holiday.emoji}
                  </span>
                )}
              </p>
              <IconTip
                id="hide-holiday-tip"
                label="Hide for this holiday"
                fallback="left"
                className="-mr-2 shrink-0"
              >
                <button
                  type="button"
                  onClick={hide}
                  aria-label={`Hide ${holiday.label}`}
                  {...opensTip("hide-holiday-tip")}
                  className="cursor-pointer grid place-items-center size-10 pointer-coarse:size-11 rounded-sm text-ink-soft hover:text-ink focus-visible:ring-2 focus-visible:ring-interactive-ink"
                >
                  <XMarkIcon className="size-4" strokeWidth={2} aria-hidden="true" />
                </button>
              </IconTip>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
