"use client";

import { useCallback, useEffect, useLayoutEffect, useState } from "react";
import { HOLIDAYS, dayInWindow, type Holiday } from "@/lib/holidays";
import { SCENE_IDS } from "@/lib/holiday-scenes";
import { HOLIDAY_OFF_KEY } from "@/lib/holiday-script";

declare global {
  interface Window {
    __holiday?: string | null;
    __holidayToday?: string | null;
  }
}

// Several components read today's holiday; turning it off or on tells them all.
const CHANGED = "holiday-changed";

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

/** Marks <html> the way the pre-paint script does (or clears it). */
function mark(id: string | null) {
  const r = document.documentElement;
  if (id) {
    r.setAttribute("data-holiday", id);
    r.toggleAttribute("data-holiday-art", SCENE_IDS.includes(id));
  } else {
    r.removeAttribute("data-holiday");
    r.removeAttribute("data-holiday-art");
  }
}

/**
 * Turns a holiday on or off (`change`) with the page sliding into or out of
 * its space (`.holiday-slot` in globals.css) instead of jumping. The numbers
 * beside the headline can move within the hero too, so they slide from exactly
 * where they were. A page that loads either way never moves.
 */
function glide(change: () => void) {
  const root = document.documentElement;
  const facts = document.querySelector(".hero-facts");
  const from = facts?.getBoundingClientRect().top ?? 0;
  root.setAttribute("data-holiday-turned", "");
  change();
  const moved = from - (facts?.getBoundingClientRect().top ?? 0);
  if (
    Math.abs(moved) > 1 &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    facts!.animate([{ translate: `0 ${moved}px` }, { translate: "0 0" }], {
      duration: 300,
      easing: "ease-out",
    });
  }
  setTimeout(() => root.removeAttribute("data-holiday-turned"), 400);
}

/**
 * Today's holiday, as the pre-paint script in app/layout.tsx found it
 * (lib/holiday-script.ts), and how far into it we are. `null` until after
 * hydration, so the statically generated pages stay cacheable; the script has
 * already held the band's space by then, so nothing moves.
 *
 * `today` is the holiday's id even when it is turned off, and `turn(on)` turns
 * it off or back on. `hide()` closes it for this holiday only (remembered in localStorage), so
 * the next holiday still shows. Preview any holiday with `?holiday=<id>`, and
 * a later night of Hanukkah or day of Kwanzaa with `&day=N` (0-based).
 */
export function useHoliday() {
  const [found, setFound] = useState<{
    holiday: Holiday | null;
    today: string | null;
    day: number;
  }>({
    holiday: null,
    today: null,
    day: 0,
  });

  useIsomorphicLayoutEffect(() => {
    const read = () => {
      const id = window.__holiday ?? null;
      // React can drop attributes the script set on <html> while hydrating;
      // put them back before paint (as ThemeSync does for the theme).
      mark(id);
      const holiday = HOLIDAYS.find((h) => h.id === id) ?? null;
      const params = new URLSearchParams(window.location.search);
      const asked = Number(params.get("day"));
      const day =
        params.has("day") && Number.isFinite(asked)
          ? asked
          : holiday
            ? dayInWindow(holiday, new Date())
            : 0;
      setFound({ holiday, today: window.__holidayToday ?? null, day });
    };
    read();
    window.addEventListener(CHANGED, read);
    return () => window.removeEventListener(CHANGED, read);
  }, []);

  const { today } = found;
  const turn = useCallback(
    (on: boolean) => {
      if (!today) return;
      try {
        const v = JSON.parse(localStorage.getItem(HOLIDAY_OFF_KEY) ?? "[]");
        const ids = (Array.isArray(v) ? v : []).filter(
          (id: string) => id !== today
        );
        localStorage.setItem(
          HOLIDAY_OFF_KEY,
          JSON.stringify(on ? ids : [...ids, today])
        );
      } catch {
        /* storage blocked: it only lasts for this visit */
      }
      window.__holiday = on ? today : null;
      glide(() => window.dispatchEvent(new Event(CHANGED)));
    },
    [today]
  );
  const hide = useCallback(() => turn(false), [turn]);

  return { ...found, hide, turn };
}
