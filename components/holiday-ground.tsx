"use client";

import Kinara from "@/components/kinara";
import { winterGround } from "@/lib/holiday-scenes";
import { useHoliday } from "@/lib/use-holiday";
import { usePathname } from "next/navigation";

const MARKUP = winterGround();

/**
 * What stands on the footer's line for a holiday that belongs to the whole
 * page: trees in the snow for Christmas week (ADR-0016); Kwanzaa's kinara on
 * every page but the home page, which has it at the top (ADR-0017).
 */
export default function HolidayGround() {
  const { holiday, day } = useHoliday();
  const home = usePathname() === "/";
  if (holiday?.id === "kwanzaa" && !home) {
    return (
      <div className="holiday-ground">
        <Kinara day={day} />
      </div>
    );
  }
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
