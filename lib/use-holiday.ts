"use client";

import { useCallback, useEffect, useLayoutEffect, useState } from "react";
import { HOLIDAYS, dayInWindow, type Holiday } from "@/lib/holidays";
import { SCENE_IDS } from "@/lib/holiday-scenes";
import { HOLIDAY_OFF_KEY } from "@/lib/holiday-script";

declare global {
  interface Window {
    __holiday?: string | null;
  }
}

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
 * Today's holiday, as the pre-paint script in app/layout.tsx found it
 * (lib/holiday-script.ts), and how far into it we are. `null` until after
 * hydration, so the statically generated pages stay cacheable; the script has
 * already held the band's space by then, so nothing moves.
 *
 * `hide()` closes it for this holiday only (remembered in localStorage), so
 * the next holiday still shows. Preview any holiday with `?holiday=<id>`, and
 * a later night of Hanukkah or day of Kwanzaa with `&day=N` (0-based).
 */
export function useHoliday() {
  const [found, setFound] = useState<{ holiday: Holiday | null; day: number }>({
    holiday: null,
    day: 0,
  });

  useIsomorphicLayoutEffect(() => {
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
    setFound({ holiday, day });
  }, []);

  const id = found.holiday?.id;
  const hide = useCallback(() => {
    if (!id) return;
    try {
      const v = JSON.parse(localStorage.getItem(HOLIDAY_OFF_KEY) ?? "[]");
      const ids: string[] = Array.isArray(v) ? v : [];
      if (!ids.includes(id)) localStorage.setItem(HOLIDAY_OFF_KEY, JSON.stringify([...ids, id]));
    } catch {
      /* storage blocked: it hides for this visit only */
    }
    window.__holiday = null;
    mark(null);
    setFound({ holiday: null, day: 0 });
  }, [id]);

  return { ...found, hide };
}
