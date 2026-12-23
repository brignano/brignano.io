// Holidays that belong to the whole page instead of a band under the header
// (ADR-0016, ADR-0017). They all follow the same rules: nothing covers text or
// takes a click, one switch in the header turns everything off and back on, and
// reduced motion gets a still version. What each one does is its own.
//
// To move a holiday over: add it here, draw it where HolidayBand and
// HolidayGround branch on its id, and take its scene out of
// lib/holiday-scenes.ts.

type PageHoliday = {
  /** What the switch says it turns off or on: "Turn off the …". */
  thing: string;
  /** The switch's icon, a Lucide path (brignano/design#270). */
  icon: string;
};

export const PAGE_HOLIDAYS: Record<string, PageHoliday> = {
  winter: {
    thing: "snow",
    icon: "m10 20-1.25-2.5L6 18M10 4 8.75 6.5 6 6M14 20l1.25-2.5L18 18M14 4l1.25 2.5L18 6M17 21l-3-6h-4M17 3l-3 6 1.5 3M2 12h6.5L10 9M20 10l-1.5 2 1.5 2M22 12h-6.5L14 15M4 10l1.5 2L4 14M7 21l3-6-1.5-3M7 3l3 6h4",
  },
  kwanzaa: {
    thing: "candles",
    icon: "M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z",
  },
};

export const PAGE_HOLIDAY_IDS = Object.keys(PAGE_HOLIDAYS);
