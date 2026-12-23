"use client";

import { winterGround } from "@/lib/holiday-scenes";
import { useHoliday } from "@/lib/use-holiday";

const MARKUP = winterGround();

/** Christmas week: trees in the snow, standing on the footer's line (ADR-0016). */
export default function HolidayGround() {
  const { holiday } = useHoliday();
  if (holiday?.id !== "winter") return null;
  return (
    <div
      data-print-hide
      aria-hidden="true"
      className="holiday-ground"
      // Built only from constants in lib/holiday-scenes.ts.
      dangerouslySetInnerHTML={{ __html: MARKUP }}
    />
  );
}
