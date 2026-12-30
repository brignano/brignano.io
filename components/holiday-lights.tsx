"use client";

import { christmasLights } from "@/lib/holiday-scenes";

const MARKUP = christmasLights();

/**
 * A string of lights hanging from the header's edge (ADR-0016), in the space
 * every page already keeps there. It scrolls away with the page. Brush a bulb
 * and it swings.
 */
export default function HolidayLights() {
  const swing = (e: React.PointerEvent) => {
    const bulb = (e.target as Element).closest(".hs-bulb");
    if (!bulb || bulb.getAnimations().length) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const a = e.movementX < 0 ? 28 : -28;
    bulb.animate(
      [0, a, -a * 0.7, a * 0.45, -a * 0.2, 0].map((d) => ({ transform: `rotate(${d}deg)` })),
      { duration: 1400, easing: "ease-in-out" },
    );
  };
  return (
    <div
      aria-hidden="true"
      className="holiday-lights"
      onPointerOver={swing}
      // Built only from constants in lib/holiday-scenes.ts.
      dangerouslySetInnerHTML={{ __html: MARKUP }}
    />
  );
}
