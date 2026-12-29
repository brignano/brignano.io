"use client";

import { useCallback, useEffect, useLayoutEffect, useState } from "react";
import { HOLIDAYS, dayOf, type Holiday } from "@/lib/holidays";
import { SCENE_IDS } from "@/lib/holiday-scenes";
import { HOLIDAY_OFF_KEY } from "@/lib/holiday-script";

type Season = {
  /** It is winter, whether or not the snow is turned off. */
  snows: boolean;
  /** It is snowing. */
  snow: boolean;
  /** Today's holiday, hidden or not. */
  today: string | null;
  /** The holiday showing. */
  holiday: string | null;
};

declare global {
  interface Window {
    __season?: Season;
  }
}

const NONE: Season = { snows: false, snow: false, today: null, holiday: null };

// Several components read the season; turning part of it off or on tells them all.
const CHANGED = "holiday-changed";

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

/** Marks <html> the way the pre-paint script does. */
function mark({ snows, snow, today, holiday }: Season) {
  const set = (name: string, value: string | null) =>
    value === null
      ? document.documentElement.removeAttribute(name)
      : document.documentElement.setAttribute(name, value);
  set("data-snow-day", snows ? (today === "christmas" ? today : "") : null);
  set("data-winter", snow ? "" : null);
  set("data-holiday", holiday);
  set("data-holiday-art", holiday && SCENE_IDS.includes(holiday) ? "" : null);
}

/** Remembers that the visitor turned `id` off, or forgets it. */
function remember(id: string, on: boolean) {
  try {
    const v = JSON.parse(localStorage.getItem(HOLIDAY_OFF_KEY) ?? "[]");
    const rest = (Array.isArray(v) ? v : []).filter((o: string) => o !== id);
    localStorage.setItem(HOLIDAY_OFF_KEY, JSON.stringify(on ? rest : [...rest, id]));
  } catch {
    /* storage blocked: it only lasts for this visit */
  }
}

/** Applies a change, with the page sliding into or out of its space
 *  (`.holiday-slot` in globals.css) instead of jumping. */
function change(next: Season) {
  const root = document.documentElement;
  root.setAttribute("data-holiday-turned", "");
  window.__season = next;
  window.dispatchEvent(new Event(CHANGED));
  setTimeout(() => root.removeAttribute("data-holiday-turned"), 400);
}

/**
 * The snow and today's holiday, as the pre-paint script in app/layout.tsx found
 * them (lib/holiday-script.ts). Nothing is on until after hydration, so the
 * static pages stay cacheable; the script has already held the space by then.
 *
 * `turnSnow` turns the snow off or on, Christmas with it. `hide` closes any
 * other holiday, for that holiday only. Both are remembered. `?holiday=<id>`
 * previews a holiday, and `&day=N` (0-based) a later day of it.
 */
export function useHoliday() {
  const [found, setFound] = useState<{ season: Season; holiday: Holiday | null; day: number }>({
    season: NONE,
    holiday: null,
    day: 0,
  });

  useIsomorphicLayoutEffect(() => {
    const read = () => {
      const season = window.__season ?? NONE;
      // React can drop attributes the script set on <html> while hydrating;
      // put them back before paint (as ThemeSync does for the theme).
      mark(season);
      const holiday = HOLIDAYS.find((h) => h.id === season.holiday) ?? null;
      const asked = new URLSearchParams(window.location.search).get("day");
      const day = asked !== null && Number.isFinite(Number(asked))
        ? Number(asked)
        : holiday
          ? dayOf(holiday, new Date())
          : 0;
      setFound({ season, holiday, day });
    };
    read();
    window.addEventListener(CHANGED, read);
    return () => window.removeEventListener(CHANGED, read);
  }, []);

  const turnSnow = useCallback((on: boolean) => {
    const s = window.__season ?? NONE;
    remember("winter", on);
    change({
      ...s,
      snow: on,
      holiday: s.today === "christmas" ? (on ? s.today : null) : s.holiday,
    });
  }, []);
  const hide = useCallback(() => {
    const s = window.__season ?? NONE;
    if (s.holiday) remember(s.holiday, false);
    change({ ...s, holiday: null });
  }, []);

  return { holiday: found.holiday, day: found.day, snow: found.season.snow, hide, turnSnow };
}
