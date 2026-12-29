// What the site dresses up for: a snowy winter and four holidays (ADR-0022).
// The visitor's own calendar date decides, so each switches on and off by
// itself with nothing to deploy. The rest of the year is plain on purpose:
// before adding a holiday, read why there are only four.
//
// A holiday also needs its logo-cursor colour in app/globals.css
// (`html[data-holiday=…]`), from design tokens.

/** [month, day], both 1-based. */
type MonthDay = readonly [number, number];

export type Holiday = {
  id: string;
  label: string;
  /** What the line under its picture says, for the ones that have a picture. */
  line?: string;
  /** First and last day, inclusive. It may run past New Year's Eve. */
  from: MonthDay;
  to: MonthDay;
};

export const HOLIDAYS: readonly Holiday[] = [
  // Lights and trees, on top of the snow.
  { id: "christmas", label: "Christmas", from: [12, 15], to: [12, 25] },
  { id: "new-year", label: "New Year", from: [12, 31], to: [1, 2] },
  {
    id: "independence-day",
    label: "Fourth of July",
    line: "Happy Fourth of July! Enjoy the cookout and the fireworks.",
    from: [7, 2],
    to: [7, 5],
  },
  {
    id: "halloween",
    label: "Halloween",
    line: "Happy Halloween! Hope you get the good candy.",
    from: [10, 25],
    to: [10, 31],
  },
];

/** When it snows: December through February, whatever the holiday. */
export const SNOW_MONTHS = [12, 1, 2];

/**
 * Which day (0-based) of `holiday` it is on `date`; 0 when it isn't on. New
 * Year's needs it: 0 is the Eve.
 */
export function dayOf({ from, to }: Holiday, date: Date): number {
  const month = date.getMonth() + 1;
  const wraps = from[0] > to[0];
  const year = date.getFullYear() - (wraps && month <= to[0] ? 1 : 0);
  const start = new Date(year, from[0] - 1, from[1]);
  const today = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  return Math.max(0, Math.round((today.getTime() - start.getTime()) / 86_400_000));
}
